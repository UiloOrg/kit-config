import type { TokenOverrides } from '@uilo/kit-tokens';
import type { ComputedRef, InjectionKey } from 'vue';

export type UiloSize = 'sm' | 'md' | 'lg';

/** 组件事件的处理器映射：元组参数展开为函数签名。 */
export type UiloComponentEventHandlers<TEvents> = {
  [K in keyof TEvents]?: TEvents[K] extends readonly unknown[]
    ? (...args: TEvents[K]) => void
    : (...args: unknown[]) => void;
};

/**
 * 单个组件的全局默认配置。
 * 各组件包通过 `declare module` 增强 `UiloComponentDefaults` 获得类型提示。
 */
export interface UiloComponentDefault<
  TProps extends object = object,
  TEmits extends object = object,
  TSlots extends object = object,
> {
  /** 组件实例未显式传入时使用的 props 默认值。 */
  props?: Partial<TProps>;
  /** 组件实例未监听时仍执行的默认事件处理器。 */
  events?: UiloComponentEventHandlers<TEmits>;
  /** 组件实例未提供同名插槽时使用的默认插槽内容。 */
  slots?: Partial<TSlots>;
}

/**
 * 组件名到默认配置的映射。
 * 组件包通过模块增强追加具体键；索引签名允许未增强的组件名先通过类型检查。
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 需保留可增强的空接口供组件包 declare module 追加键
export interface UiloComponentDefaults extends Record<string, UiloComponentDefault | undefined> {}

/** 读取某个组件的默认配置类型。 */
export type UiloComponentDefaultOf<K extends keyof UiloComponentDefaults> =
  UiloComponentDefaults[K];

export type UiloTheme = 'light' | 'dark' | 'system';

/** 组件内置文案；与 @uilo/kit-i18n 一致使用对象访问，不使用字符串 key。 */
export interface UiloLocaleMessages {
  common: {
    close: string;
    confirm: string;
    cancel: string;
    clear: string;
    empty: string;
    loading: string;
    remove: string;
    create: string;
    increase: string;
    decrease: string;
    moreItems: string;
  };
  pagination: {
    previous: string;
    next: string;
    jumpTo: string;
    page: string;
    total: string;
    itemsPerPage: string;
  };
  tree: {
    expand: string;
    collapse: string;
  };
  tabs: {
    showAll: string;
    showLess: string;
  };
  upload: {
    click: string;
    hint: string;
    remove: string;
  };
  image: {
    preview: string;
  };
  table: {
    selectAll: string;
    selectRow: string;
  };
  imageViewer: {
    close: string;
    prev: string;
    next: string;
    zoomIn: string;
    zoomOut: string;
    rotate: string;
    reset: string;
  };
}

/** 中文是组件内置文案的唯一源。 */
export const zhCN: UiloLocaleMessages = {
  common: {
    close: '关闭',
    confirm: '确认',
    cancel: '取消',
    clear: '清除',
    empty: '暂无数据',
    loading: '加载中…',
    remove: '移除',
    create: '创建',
    increase: '增加',
    decrease: '减少',
    moreItems: '还有 {count} 项',
  },
  pagination: {
    previous: '上一页',
    next: '下一页',
    jumpTo: '跳至',
    page: '页',
    total: '共 {total} 条',
    itemsPerPage: '{size} 条/页',
  },
  tree: {
    expand: '展开',
    collapse: '收起',
  },
  tabs: {
    showAll: '全部',
    showLess: '收起',
  },
  upload: {
    click: '点击选择文件',
    hint: '点击或拖拽文件到此处',
    remove: '移除',
  },
  image: {
    preview: '预览',
  },
  table: {
    selectAll: '全选',
    selectRow: '选择行',
  },
  imageViewer: {
    close: '关闭',
    prev: '上一张',
    next: '下一张',
    zoomIn: '放大',
    zoomOut: '缩小',
    rotate: '旋转',
    reset: '重置',
  },
};

/** 英文语言包，键与中文一一对应。 */
export const enUS: UiloLocaleMessages = {
  common: {
    close: 'Close',
    confirm: 'Confirm',
    cancel: 'Cancel',
    clear: 'Clear',
    empty: 'No data',
    loading: 'Loading…',
    remove: 'Remove',
    create: 'Create',
    increase: 'Increase',
    decrease: 'Decrease',
    moreItems: '{count} more',
  },
  pagination: {
    previous: 'Previous page',
    next: 'Next page',
    jumpTo: 'Go to',
    page: 'Page',
    total: 'Total {total}',
    itemsPerPage: '{size} / page',
  },
  tree: {
    expand: 'Expand',
    collapse: 'Collapse',
  },
  tabs: {
    showAll: 'All',
    showLess: 'Less',
  },
  upload: {
    click: 'Click to choose a file',
    hint: 'Click or drop files here',
    remove: 'Remove',
  },
  image: {
    preview: 'Preview',
  },
  table: {
    selectAll: 'Select all',
    selectRow: 'Select row',
  },
  imageViewer: {
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    rotate: 'Rotate',
    reset: 'Reset',
  },
};

/** 内置语言包，键为语言标识。 */
export const locales: Record<string, UiloLocaleMessages> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

/** 全局前端配置：组件默认值与语言包。 */
export interface UiloConfig {
  /** 组件内置文案语言包，默认 `zhCN`。 */
  locale: UiloLocaleMessages;
  /** 语言标识，用于 `<html lang>` 等场景，默认 `zh-CN`。 */
  localeName: string;
  /** 组件默认密度，默认 `md`。 */
  size: UiloSize;
  /** 全局层级基线，浮层按此递增。 */
  zIndex: number;
  /** CSS 类名前缀，默认 `u`。 */
  classPrefix: string;
  /** 主题模式；`system` 跟随系统。 */
  theme: UiloTheme;
  /** 全局浮层挂载点；元素、选择器或 null（自动管理 overlay 根节点）。 */
  overlayContainer?: string | HTMLElement | null;
  /** 统一 token 覆盖：键可写完整变量名或省略 --uilo- 前缀。 */
  tokens?: TokenOverrides;
  /**
   * 按组件名声明的全局默认配置，如 `componentsDefault.UButton.props.variant`。
   * 允许为空；未声明的组件回退到组件内置默认值。
   */
  componentsDefault: UiloComponentDefaults;
}

export const defaultUiloConfig: UiloConfig = {
  locale: zhCN,
  localeName: 'zh-CN',
  size: 'md',
  zIndex: 2000,
  classPrefix: 'u',
  theme: 'light',
  overlayContainer: null,
  componentsDefault: {},
};

export const UILO_CONFIG_KEY: InjectionKey<ComputedRef<UiloConfig>> = Symbol.for('uilo-config');

/** 表单标签位置：上下、左右、行内。 */
export type FormLabelPosition = 'top' | 'left' | 'inline';

/** 表单标签对齐方式。 */
export type FormLabelAlign = 'left' | 'right';

/** 表单容器向字段提供的布局上下文。 */
export interface FormContext {
  /** 标签位置。 */
  labelPosition: FormLabelPosition;
  /** 左右布局时的标签宽度（数字按 px）。 */
  labelWidth?: string | number;
  /** 标签对齐。 */
  labelAlign: FormLabelAlign;
}

/** 表单布局上下文 key，跨包共享同一个 Symbol。 */
export const FORM_CONTEXT_KEY: InjectionKey<FormContext> = Symbol.for('uilo-form');

/** 合并单个组件的默认配置：props/events/slots 逐项覆盖，其余字段整体覆盖。 */
export const mergeComponentDefault = (
  base: UiloComponentDefault | undefined,
  overrides: UiloComponentDefault | undefined,
): UiloComponentDefault => {
  if (!base) return overrides ?? {};
  if (!overrides) return base;
  return {
    ...base,
    ...overrides,
    props: { ...base.props, ...overrides.props },
    events: { ...base.events, ...overrides.events },
    slots: { ...base.slots, ...overrides.slots },
  };
};

/** 逐个组件合并默认配置，供嵌套 Provider 继承并覆盖。 */
export const mergeComponentDefaults = (
  base: UiloComponentDefaults = {},
  overrides: UiloComponentDefaults = {},
): UiloComponentDefaults => {
  const result: Record<string, UiloComponentDefault | undefined> = { ...base };
  for (const [name, override] of Object.entries(overrides)) {
    result[name] = mergeComponentDefault(result[name], override);
  }
  return result as UiloComponentDefaults;
};

/** 逐层覆盖配置；`localeName` 切换且未显式传 `locale` 时使用内置语言包。 */
export const mergeConfig = (base: UiloConfig, overrides: Partial<UiloConfig> = {}): UiloConfig => {
  const localeName = overrides.localeName ?? base.localeName;
  const locale =
    overrides.locale ??
    (overrides.localeName && overrides.localeName !== base.localeName
      ? (locales[localeName] ?? base.locale)
      : base.locale);
  const componentsDefault = mergeComponentDefaults(
    base.componentsDefault,
    overrides.componentsDefault ?? {},
  );
  return { ...base, ...overrides, locale, localeName, componentsDefault };
};

/** 把任意尺寸收敛到组件支持的集合，未知时回退 md。 */
export const resolveSize = <T extends string>(size: string, allowed: readonly T[]): T => {
  if (allowed.includes(size as T)) return size as T;
  return (allowed.includes('md' as T) ? 'md' : allowed[0]) as T;
};
