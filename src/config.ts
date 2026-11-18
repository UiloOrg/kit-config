import type { ComputedRef, InjectionKey } from 'vue';

export type UiloSize = 'sm' | 'md' | 'lg';

export type UiloTheme = 'light' | 'dark' | 'system';

/** 组件内置文案；与 @uilo/kit-i18n 一致使用对象访问，不使用字符串 key。 */
export interface UiloLocaleMessages {
  common: {
    close: string;
    cancel: string;
    clear: string;
    empty: string;
  };
  pagination: {
    previous: string;
    next: string;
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
    hint: string;
    remove: string;
  };
  image: {
    preview: string;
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
    cancel: '取消',
    clear: '清除',
    empty: '暂无数据',
  },
  pagination: {
    previous: '上一页',
    next: '下一页',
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
    hint: '点击或拖拽文件到此处',
    remove: '移除',
  },
  image: {
    preview: '预览',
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
    cancel: 'Cancel',
    clear: 'Clear',
    empty: 'No data',
  },
  pagination: {
    previous: 'Previous page',
    next: 'Next page',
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
    hint: 'Click or drop files here',
    remove: 'Remove',
  },
  image: {
    preview: 'Preview',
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
}

export const defaultUiloConfig: UiloConfig = {
  locale: zhCN,
  localeName: 'zh-CN',
  size: 'md',
  zIndex: 2000,
  classPrefix: 'u',
  theme: 'light',
  overlayContainer: null,
};

export const UILO_CONFIG_KEY: InjectionKey<ComputedRef<UiloConfig>> = Symbol.for('uilo-config');

/** 逐层覆盖配置；`localeName` 切换且未显式传 `locale` 时使用内置语言包。 */
export const mergeConfig = (base: UiloConfig, overrides: Partial<UiloConfig> = {}): UiloConfig => {
  const localeName = overrides.localeName ?? base.localeName;
  const locale =
    overrides.locale ??
    (overrides.localeName && overrides.localeName !== base.localeName
      ? (locales[localeName] ?? base.locale)
      : base.locale);
  return { ...base, ...overrides, locale, localeName };
};

/** 把任意尺寸收敛到组件支持的集合，未知时回退 md。 */
export const resolveSize = <T extends string>(size: string, allowed: readonly T[]): T => {
  if (allowed.includes(size as T)) return size as T;
  return (allowed.includes('md' as T) ? 'md' : allowed[0]) as T;
};
