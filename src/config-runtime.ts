import {
  getDefaultOverlayContainer,
  setDefaultOverlayContainer,
  type OverlayTarget,
} from '@uilo/kit-overlay';
import { UILO_STYLE_ATTRIBUTE, setStyleMode, type UiloStyleMode } from '@uilo/kit-style';
import { setBrand, setTheme } from '@uilo/kit-tokens';
import { shallowRef, watch, type ComputedRef, type ShallowRef, type WatchStopHandle } from 'vue';

import type { UiloConfig, UiloConfigPatch } from './config';

export type ConfigSubscriber = (next: UiloConfig, prev: UiloConfig) => void;

/** 一个配置作用域；根实例、Provider 子作用域共用。 */
export interface ConfigNode {
  id: number;
  depth: number;
  overrides: ShallowRef<UiloConfigPatch>;
  value: ComputedRef<UiloConfig>;
  parent: ConfigNode | null;
  root: HTMLElement | null;
  initializeStyle: boolean;
  persistThemeKey?: string;
  runtime: ConfigRuntime | null;
  disposed: boolean;
  stopValueWatch: WatchStopHandle;
  subscribers: Set<ConfigSubscriber>;
}

interface RootSnapshot {
  theme: string | undefined;
  themePreference: string | undefined;
  brand: string | undefined;
  style: string | null;
  tokens: Map<string, string>;
  overlay: OverlayTarget;
}

export interface ConfigRuntime {
  root: HTMLElement;
  nodes: ConfigNode[];
  snapshot: RootSnapshot;
  version: ShallowRef<number>;
  stop: WatchStopHandle;
  themeStop: (() => void) | null;
  styleStop: (() => void) | null;
  appliedTheme: string | null;
  appliedBrand: string | null | undefined;
  appliedStyle: UiloStyleMode | null;
  appliedOverlay: OverlayTarget;
  appliedTokens: Set<string>;
}

interface ExplicitValue<K extends keyof UiloConfig> {
  node: ConfigNode;
  value: UiloConfig[K];
}

const runtimes = new Map<HTMLElement, ConfigRuntime>();

const CAPTURED_TOKENS = /^--uilo-/;

const captureSnapshot = (root: HTMLElement): RootSnapshot => {
  const tokens = new Map<string, string>();
  for (const property of [...root.style]) {
    if (CAPTURED_TOKENS.test(property)) tokens.set(property, root.style.getPropertyValue(property));
  }
  return {
    theme: root.dataset.theme,
    themePreference: root.dataset.themePreference,
    brand: root.dataset.brand,
    style: root.getAttribute(UILO_STYLE_ATTRIBUTE),
    tokens,
    overlay: getDefaultOverlayContainer(),
  };
};

const findExplicit = <K extends keyof UiloConfig>(
  runtime: ConfigRuntime,
  key: K,
): ExplicitValue<K> | null => {
  for (let index = runtime.nodes.length - 1; index >= 0; index -= 1) {
    const node = runtime.nodes[index];
    if (node && Object.prototype.hasOwnProperty.call(node.overrides.value, key)) {
      return { node, value: node.value.value[key] };
    }
  }
  return null;
};

const resolveStyle = (runtime: ConfigRuntime): ExplicitValue<'style'> | null => {
  const explicit = findExplicit(runtime, 'style');
  if (explicit) return explicit;
  if (!runtime.nodes.some((node) => node.initializeStyle)) return null;
  const top = runtime.nodes[runtime.nodes.length - 1];
  return top ? { node: top, value: top.value.value.style } : null;
};

const restoreTheme = (snapshot: RootSnapshot, root: HTMLElement): void => {
  if (snapshot.theme === undefined) delete root.dataset.theme;
  else root.dataset.theme = snapshot.theme;
  if (snapshot.themePreference === undefined) delete root.dataset.themePreference;
  else root.dataset.themePreference = snapshot.themePreference;
};

const restoreBrand = (snapshot: RootSnapshot, root: HTMLElement): void => {
  if (snapshot.brand === undefined) delete root.dataset.brand;
  else root.dataset.brand = snapshot.brand;
};

const restoreStyle = (snapshot: RootSnapshot, root: HTMLElement): void => {
  if (snapshot.style === null) root.removeAttribute(UILO_STYLE_ATTRIBUTE);
  else root.setAttribute(UILO_STYLE_ATTRIBUTE, snapshot.style);
};

const applyTheme = (runtime: ConfigRuntime, winner: ExplicitValue<'theme'> | null): void => {
  const key = winner
    ? `${winner.node.id}:${winner.value}:${winner.node.persistThemeKey ?? ''}`
    : null;
  const previous = runtime.appliedTheme;
  if (previous === key) return;
  runtime.themeStop?.();
  runtime.themeStop = null;
  runtime.appliedTheme = key;
  if (!winner) {
    if (previous !== null) restoreTheme(runtime.snapshot, runtime.root);
    return;
  }
  const options: { root: HTMLElement; persistKey?: string } = { root: runtime.root };
  if (winner.node.persistThemeKey) options.persistKey = winner.node.persistThemeKey;
  runtime.themeStop = setTheme(winner.value, options);
};

const applyBrand = (runtime: ConfigRuntime, winner: ExplicitValue<'brand'> | null): void => {
  if (!winner) {
    if (runtime.appliedBrand !== undefined) {
      runtime.appliedBrand = undefined;
      restoreBrand(runtime.snapshot, runtime.root);
    }
    return;
  }
  if (runtime.appliedBrand === winner.value) return;
  runtime.appliedBrand = winner.value;
  setBrand(winner.value ?? null, runtime.root);
};

const applyStyle = (runtime: ConfigRuntime, winner: ExplicitValue<'style'> | null): void => {
  if (!winner) {
    if (runtime.appliedStyle !== null) {
      runtime.styleStop?.();
      runtime.styleStop = null;
      runtime.appliedStyle = null;
      restoreStyle(runtime.snapshot, runtime.root);
    }
    return;
  }
  if (runtime.appliedStyle === winner.value) return;
  runtime.styleStop?.();
  runtime.styleStop = setStyleMode(winner.value, { root: runtime.root });
  runtime.appliedStyle = winner.value;
};

const applyOverlay = (
  runtime: ConfigRuntime,
  winner: ExplicitValue<'overlayContainer'> | null,
): void => {
  if (!winner) {
    if (runtime.appliedOverlay !== undefined) {
      runtime.appliedOverlay = undefined;
      setDefaultOverlayContainer(runtime.snapshot.overlay);
    }
    return;
  }
  if (runtime.appliedOverlay === winner.value) return;
  runtime.appliedOverlay = winner.value;
  setDefaultOverlayContainer(winner.value);
};

const toTokenProperty = (name: string): string => (name.startsWith('--') ? name : `--uilo-${name}`);

const restoreToken = (snapshot: RootSnapshot, root: HTMLElement, property: string): void => {
  if (snapshot.tokens.has(property))
    root.style.setProperty(property, snapshot.tokens.get(property) ?? '');
  else root.style.removeProperty(property);
};

const applyTokens = (runtime: ConfigRuntime, tokens: UiloConfig['tokens']): void => {
  const desired = new Map<string, string>();
  for (const [name, value] of Object.entries(tokens ?? {})) {
    if (typeof value !== 'string' || value === '') continue;
    desired.set(toTokenProperty(name), value);
  }
  for (const property of runtime.appliedTokens) {
    if (!desired.has(property)) restoreToken(runtime.snapshot, runtime.root, property);
  }
  for (const [property, value] of desired) runtime.root.style.setProperty(property, value);
  runtime.appliedTokens = new Set(desired.keys());
};

const reconcile = (runtime: ConfigRuntime): void => {
  const top = runtime.nodes[runtime.nodes.length - 1];
  if (!top) return;
  applyTheme(runtime, findExplicit(runtime, 'theme'));
  applyBrand(runtime, findExplicit(runtime, 'brand'));
  applyStyle(runtime, resolveStyle(runtime));
  applyOverlay(runtime, findExplicit(runtime, 'overlayContainer'));
  applyTokens(runtime, top.value.value.tokens);
};

const disposeRuntime = (runtime: ConfigRuntime): void => {
  runtime.stop();
  runtime.themeStop?.();
  runtime.themeStop = null;
  if (runtime.appliedTheme !== null) restoreTheme(runtime.snapshot, runtime.root);
  if (runtime.appliedBrand !== undefined) restoreBrand(runtime.snapshot, runtime.root);
  runtime.styleStop?.();
  runtime.styleStop = null;
  if (runtime.appliedStyle !== null) restoreStyle(runtime.snapshot, runtime.root);
  if (runtime.appliedOverlay !== undefined) setDefaultOverlayContainer(runtime.snapshot.overlay);
  for (const property of runtime.appliedTokens) {
    restoreToken(runtime.snapshot, runtime.root, property);
  }
  runtime.appliedTokens.clear();
};

const createRuntime = (root: HTMLElement): ConfigRuntime => {
  const runtime: ConfigRuntime = {
    root,
    nodes: [],
    snapshot: captureSnapshot(root),
    version: shallowRef(0),
    stop: () => undefined,
    themeStop: null,
    styleStop: null,
    appliedTheme: null,
    appliedBrand: undefined,
    appliedStyle: null,
    appliedOverlay: undefined,
    appliedTokens: new Set(),
  };
  runtime.stop = watch(runtime.version, () => reconcile(runtime), { flush: 'sync' });
  return runtime;
};

/** 注册作用域并触发一次副作用同步。 */
export const registerConfigNode = (node: ConfigNode): void => {
  if (node.disposed) return;
  const root = node.root ?? (typeof document === 'undefined' ? null : document.documentElement);
  if (!root) return;
  node.root = root;
  let runtime = runtimes.get(root);
  if (!runtime) {
    runtime = createRuntime(root);
    runtimes.set(root, runtime);
  }
  if (!runtime.nodes.includes(node)) {
    runtime.nodes.push(node);
    runtime.nodes.sort((left, right) => left.depth - right.depth);
  }
  node.runtime = runtime;
  runtime.version.value += 1;
};

/** 注销作用域；最后一个作用域退出时恢复宿主快照。 */
export const unregisterConfigNode = (node: ConfigNode): void => {
  const runtime = node.runtime;
  node.runtime = null;
  if (!runtime) return;
  runtime.nodes = runtime.nodes.filter((item) => item !== node);
  if (runtime.nodes.length === 0) {
    disposeRuntime(runtime);
    runtimes.delete(runtime.root);
    return;
  }
  runtime.version.value += 1;
};

/** 触发已注册作用域的副作用重新计算。 */
export const bumpConfigRuntime = (runtime: ConfigRuntime): void => {
  runtime.version.value += 1;
};
