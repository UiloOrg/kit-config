import { getCurrentInstance, onScopeDispose, readonly, ref, type Ref } from 'vue';

/** 当前输入能力。 */
export interface InputMode {
  /** 主指针是否为粗指针（触屏）。 */
  coarsePointer: boolean;
  /** 主指针是否不支持 hover。 */
  noHover: boolean;
  /** 是否使用紧凑触屏交互（粗指针 + 窄视口）。 */
  compactTouch: boolean;
}

const COARSE_QUERY = '(pointer: coarse)';
const NO_HOVER_QUERY = '(hover: none)';
const COMPACT_QUERY = '(max-width: 767px)';

const matches = (query: string): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;

const isMobileDisabled = (): boolean =>
  typeof document !== 'undefined' && document.documentElement.dataset.uiloMobile === 'off';

const isTouchPreview = (): boolean =>
  typeof document !== 'undefined' && document.documentElement.hasAttribute('data-uilo-touch');

/**
 * 读取当前输入能力；纯函数便于测试与 SSR 回退。
 * 文档站通过 `html[data-uilo-touch]` 模拟触屏，`data-uilo-mobile="off"` 关闭移动增强。
 */
export const readInputMode = (): InputMode => {
  if (isMobileDisabled()) {
    return { coarsePointer: false, noHover: false, compactTouch: false };
  }
  const preview = isTouchPreview();
  const coarsePointer = preview || matches(COARSE_QUERY);
  const noHover = preview || matches(NO_HOVER_QUERY);
  const narrow = matches(COMPACT_QUERY);
  return {
    coarsePointer,
    noHover,
    compactTouch: coarsePointer && narrow,
  };
};

/**
 * 响应式读取输入能力。
 * 只用于交互结构选择；像素级布局仍由 CSS 容器查询与断点承担。
 */
export const useInputMode = (): Readonly<Ref<InputMode>> => {
  const mode = ref<InputMode>(readInputMode());

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    // Chromium 浏览器测试环境无法移除 window/document，SSR 守卫仅在无 DOM 环境执行。
    /* c8 ignore next 2 */
    return readonly(mode);
  }

  const update = (): void => {
    mode.value = readInputMode();
  };
  const queries = [COARSE_QUERY, NO_HOVER_QUERY, COMPACT_QUERY].map((query) =>
    window.matchMedia(query),
  );
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-uilo-touch', 'data-uilo-mobile'],
  });
  for (const query of queries) query.addEventListener('change', update);

  if (getCurrentInstance()) {
    onScopeDispose(() => {
      observer.disconnect();
      for (const query of queries) query.removeEventListener('change', update);
    });
  }

  return readonly(mode);
};
