import { computed, inject, type ComputedRef } from 'vue';

import { UILO_CONFIG_KEY, defaultUiloConfig, resolveSize, type UiloConfig } from './config';

export { default as UiloConfigProvider } from './UiloConfigProvider.vue';
export { BUTTON_GROUP_KEY } from './button-group';
export type { ButtonGroupContext, ButtonGroupSize, ButtonGroupVariant } from './button-group';
export {
  UILO_CONFIG_KEY,
  FORM_CONTEXT_KEY,
  resolveSize,
  enUS,
  locales,
  zhCN,
  defaultUiloConfig,
  mergeConfig,
  type UiloConfig,
  type UiloLocaleMessages,
  type UiloSize,
  type UiloTheme,
  type FormContext,
  type FormLabelAlign,
  type FormLabelPosition,
} from './config';

/** 读取最近的全局配置；未包裹 Provider 时返回默认配置。 */
export const useUiloConfig = (): ComputedRef<UiloConfig> =>
  inject(UILO_CONFIG_KEY, null) ?? computed(() => defaultUiloConfig);

/** 读取组件内置文案语言包与语言标识。 */
export const useUiloLocale = () => {
  const config = useUiloConfig();
  return {
    locale: computed(() => config.value.locale),
    localeName: computed(() => config.value.localeName),
  };
};

/** 组件尺寸默认值：props 优先，其次全局 size，并收敛到组件支持的集合。 */
export const useComponentSize = <T extends string>(
  props: { size?: string | undefined },
  allowed: readonly T[],
): ComputedRef<T> => {
  const config = useUiloConfig();
  return computed(() => resolveSize(props.size ?? config.value.size, allowed));
};
