import { computed, getCurrentInstance, inject, shallowRef, watch } from 'vue';

import {
  defaultUiloConfig,
  mergeConfig,
  mergeConfigOverrides,
  type UiloConfig,
  type UiloConfigPatch,
} from './config';
import {
  bumpConfigRuntime,
  registerConfigNode,
  unregisterConfigNode,
  type ConfigNode,
  type ConfigSubscriber,
} from './config-runtime';

import type { App, InjectionKey } from 'vue';

export interface UiloConfigOptions {
  /** 副作用写入根元素，默认 `<html>`；SSR 下只维护状态。 */
  root?: HTMLElement;
  /** 应用级实例：theme 写入 localStorage 的 key。 */
  persistThemeKey?: string;
  /** 父作用域；`UiloConfigProvider` 使用。 */
  parent?: UiloConfigApi;
}

export interface UiloConfigApi {
  /** 当前有效配置；组件继续使用 `config.value.xxx` 读取。 */
  readonly value: Readonly<UiloConfig>;
  /** 当前有效配置快照。 */
  get(): Readonly<UiloConfig>;
  /** 修改当前作用域的显式覆盖。 */
  set(patch: UiloConfigPatch): void;
  /** 清空当前作用域覆盖。 */
  reset(): void;
  /** 注销作用域并恢复父级/宿主状态。 */
  dispose(): void;
  /** 订阅有效配置变化；返回取消函数。 */
  subscribe(listener: ConfigSubscriber): () => void;
  /** 作为 Vue 插件安装：`app.use(config)`。 */
  install(app: App): void;
}

export const UILO_CONFIG_KEY: InjectionKey<UiloConfigApi> = Symbol.for('uilo-config');

const nodeByApi = new WeakMap<UiloConfigApi, ConfigNode>();
const EFFECT_KEYS = ['theme', 'brand', 'tokens', 'style', 'overlayContainer'] as const;
let nodeSequence = 0;

const normalizeOverrides = (patch: UiloConfigPatch = {}): UiloConfigPatch =>
  mergeConfigOverrides({}, patch);

const hasEffectFields = (patch: UiloConfigPatch): boolean =>
  EFFECT_KEYS.some((key) => Object.prototype.hasOwnProperty.call(patch, key));

const persistTheme = (node: ConfigNode, patch: UiloConfigPatch): void => {
  if (!node.persistThemeKey || !Object.prototype.hasOwnProperty.call(patch, 'theme')) return;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(node.persistThemeKey, String(patch.theme));
  } catch {
    // 隐私模式下 localStorage 可能不可写，配置本身仍应生效。
  }
};

const removePersistedTheme = (node: ConfigNode): void => {
  if (!node.persistThemeKey || typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(node.persistThemeKey);
  } catch {
    // 同上。
  }
};

const ensureRegistered = (node: ConfigNode): void => {
  if (!node.runtime) registerConfigNode(node);
};

const applyPatch = (node: ConfigNode, patch: UiloConfigPatch): void => {
  if (node.disposed) return;
  node.overrides.value = mergeConfigOverrides(node.overrides.value, patch);
  persistTheme(node, patch);
  if (hasEffectFields(patch)) ensureRegistered(node);
};

const resetNode = (node: ConfigNode): void => {
  if (node.disposed) return;
  node.overrides.value = {};
  removePersistedTheme(node);
};

const disposeNode = (node: ConfigNode): void => {
  if (node.disposed) return;
  node.disposed = true;
  unregisterConfigNode(node);
  node.stopValueWatch();
  node.subscribers.clear();
  removePersistedTheme(node);
};

const subscribeNode = (node: ConfigNode, listener: ConfigSubscriber): (() => void) => {
  if (node.disposed) return () => undefined;
  node.subscribers.add(listener);
  return () => {
    node.subscribers.delete(listener);
  };
};

const createApi = (node: ConfigNode): UiloConfigApi => {
  const api: UiloConfigApi = {
    get value() {
      return node.value.value;
    },
    get() {
      return node.value.value;
    },
    set(patch) {
      applyPatch(node, patch);
    },
    reset() {
      resetNode(node);
    },
    dispose() {
      disposeNode(node);
    },
    subscribe(listener) {
      return subscribeNode(node, listener);
    },
    install(app) {
      node.initializeStyle = true;
      app.provide(UILO_CONFIG_KEY, api);
      registerConfigNode(node);
    },
  };
  return api;
};

interface NodeInit {
  overrides: UiloConfigPatch;
  parent: ConfigNode | null;
  root?: HTMLElement;
  persistThemeKey?: string;
  initializeStyle?: boolean;
}

const createNode = (init: NodeInit): UiloConfigApi => {
  const id = (nodeSequence += 1);
  const overrides = shallowRef<UiloConfigPatch>(init.overrides);
  const value = computed<UiloConfig>(() =>
    mergeConfig(init.parent ? init.parent.value.value : defaultUiloConfig, overrides.value),
  );
  const node: ConfigNode = {
    id,
    depth: init.parent ? init.parent.depth + 1 : 0,
    overrides,
    value,
    parent: init.parent,
    root:
      init.root ??
      init.parent?.root ??
      (typeof document === 'undefined' ? null : document.documentElement),
    initializeStyle: init.initializeStyle ?? false,
    persistThemeKey: init.persistThemeKey,
    runtime: null,
    disposed: false,
    stopValueWatch: () => undefined,
    subscribers: new Set(),
  };
  const api = createApi(node);
  nodeByApi.set(api, node);
  node.stopValueWatch = watch(
    value,
    (next, prev) => {
      if (node.runtime) bumpConfigRuntime(node.runtime);
      for (const subscriber of [...node.subscribers]) subscriber(next, prev ?? next);
    },
    { flush: 'sync' },
  );
  if (node.initializeStyle || hasEffectFields(overrides.value)) registerConfigNode(node);
  return api;
};

/** 创建独立配置作用域；不传 `parent` 时为应用级实例。 */
export const createUiloConfig = (
  initial: UiloConfigPatch = {},
  options: UiloConfigOptions = {},
): UiloConfigApi => {
  const parent = options.parent ? (nodeByApi.get(options.parent) ?? null) : null;
  return createNode({
    overrides: normalizeOverrides(initial),
    parent,
    root: options.root,
    persistThemeKey: options.persistThemeKey,
  });
};

/** 默认应用级实例；未 `app.use` 时作为兜底。 */
export const uiloConfig: UiloConfigApi = createUiloConfig();

/** 读取最近的配置作用域；无 Provider 时返回默认实例。 */
export const useUiloConfig = (): UiloConfigApi =>
  getCurrentInstance() ? inject(UILO_CONFIG_KEY, uiloConfig) : uiloConfig;

/** 供 Provider 创建子作用域。 */
export const createProviderConfig = (
  parent: UiloConfigApi,
  initial: UiloConfigPatch,
): UiloConfigApi =>
  createNode({
    overrides: normalizeOverrides(initial),
    parent: nodeByApi.get(parent) ?? null,
    initializeStyle: true,
  });

/** 供 Provider 替换本层覆盖，避免 props 变更后旧字段残留。 */
export const replaceProviderConfig = (api: UiloConfigApi, patch: UiloConfigPatch): void => {
  const node = nodeByApi.get(api);
  if (!node || node.disposed) return;
  node.overrides.value = normalizeOverrides(patch);
  if (hasEffectFields(node.overrides.value)) ensureRegistered(node);
};
