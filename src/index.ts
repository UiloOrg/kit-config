import { computed, getCurrentInstance } from 'vue';

import {
  resolveSize,
  type MobileMode,
  type UiloComponentDefault,
  type UiloComponentDefaults,
} from './config';
import { useUiloConfig as useUiloConfigForScope } from './config-api';

import type { ComputedRef } from 'vue';

export { default as UiloConfigProvider } from './UiloConfigProvider.vue';
export {
  UILO_CONFIG_KEY,
  createUiloConfig,
  uiloConfig,
  useUiloConfig,
  type UiloConfigApi,
  type UiloConfigOptions,
} from './config-api';
export { readInputMode, useInputMode, type InputMode } from './input-mode';
export { BUTTON_GROUP_KEY } from './button-group';
export type { ButtonGroupContext, ButtonGroupSize, ButtonGroupVariant } from './button-group';
export {
  FORM_CONTEXT_KEY,
  resolveSize,
  enUS,
  locales,
  zhCN,
  defaultUiloConfig,
  mergeConfig,
  mergeComponentDefault,
  mergeComponentDefaults,
  type UiloComponentDefault,
  type UiloComponentDefaults,
  type UiloComponentEventHandlers,
  type UiloConfig,
  type UiloConfigPatch,
  type MobileMode,
  type UPickerProps,
  type UiloLocaleMessages,
  type UiloSize,
  type UiloStyleMode,
  type UiloTheme,
  type FormContext,
  type FormLabelAlign,
  type FormLabelPosition,
} from './config';

/** 读取组件内置文案语言包与语言标识。 */
export const useUiloLocale = () => {
  const config = useUiloConfigForScope();
  return {
    locale: computed(() => config.value.locale),
    localeName: computed(() => config.value.localeName),
  };
};

/** 组件尺寸默认值：实例 props > 组件默认配置 > 全局 size，并收敛到组件支持的集合。 */
export const useComponentSize = <T extends string>(
  props: { size?: string | undefined },
  allowed: readonly T[],
  componentName?: string,
): ComputedRef<T> => {
  const config = useUiloConfigForScope();
  const instance = getCurrentInstance();
  return computed(() => {
    const name = componentName ?? (instance?.type as { __name?: string } | null)?.__name;
    const configured = name
      ? (config.value.componentsDefault[name]?.props as { size?: string } | undefined)?.size
      : undefined;
    const value = isExplicitProp(instance, 'size') ? props.size : (configured ?? config.value.size);
    return resolveSize(value ?? config.value.size, allowed);
  });
};

/** 读取组件级默认配置；未配置时返回 undefined。 */
export const useComponentDefaults = <K extends string>(
  name: K,
): ComputedRef<ComponentDefaultByName<K> | undefined> => {
  const config = useUiloConfigForScope();
  return computed(() => {
    const defaults = config.value.componentsDefault as unknown as Record<
      string,
      UiloComponentDefault | undefined
    >;
    return defaults[name] as ComponentDefaultByName<K> | undefined;
  });
};

/** 解析选择类组件的移动面板模式：显式值 > `componentsDefault.UPicker` > auto。 */
export const useMobileMode = (mode?: () => MobileMode | undefined): ComputedRef<MobileMode> => {
  const defaults = useComponentDefaults('UPicker');
  return computed(() => mode?.() ?? defaults.value?.props?.mobileMode ?? 'auto');
};

/**
 * 合并组件级 props 默认值。
 * 父级显式传入的属性始终优先；其次 `componentsDefault.<组件>.props`；最后是组件内置默认值。
 */
export const useComponentProps = <P extends object>(name: string, props: P): P => {
  const config = useUiloConfigForScope();
  const instance = getCurrentInstance();
  return new Proxy(props, {
    get(target, key, receiver) {
      if (typeof key !== 'string' || isExplicitProp(instance, key)) {
        return Reflect.get(target, key, receiver);
      }
      const defaults = config.value.componentsDefault as unknown as Record<
        string,
        UiloComponentDefault | undefined
      >;
      const configured = defaults[name]?.props as Record<string, unknown> | undefined;
      if (configured && key in configured && configured[key] !== undefined) {
        return configured[key];
      }
      return Reflect.get(target, key, receiver);
    },
  });
};

/** 读取组件级默认事件处理器；组件在 emit 时一并调用。 */
export const useComponentEvents = <K extends string>(name: K) => {
  const defaults = useComponentDefaults(name);
  return computed<Record<string, ((...args: unknown[]) => void) | undefined>>(
    () =>
      (defaults.value?.events ?? {}) as Record<string, ((...args: unknown[]) => void) | undefined>,
  );
};

/** 读取组件级默认插槽内容；组件在渲染时优先使用父级同名插槽。 */
export const useComponentSlots = <K extends string>(name: K) => {
  const defaults = useComponentDefaults(name);
  return computed<Record<string, (() => unknown) | undefined>>(
    () => (defaults.value?.slots ?? {}) as Record<string, (() => unknown) | undefined>,
  );
};

type ComponentDefaultByName<K extends string> = K extends keyof UiloComponentDefaults
  ? UiloComponentDefaults[K]
  : UiloComponentDefault;

const toKebabCase = (value: string): string =>
  value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/** 判断属性是否由父级显式传入，兼容 camelCase 与 kebab-case 两种写法。 */
const isExplicitProp = (instance: ReturnType<typeof getCurrentInstance>, name: string): boolean => {
  const raw = instance?.vnode.props;
  return Boolean(raw && (name in raw || toKebabCase(name) in raw));
};
