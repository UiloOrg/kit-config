import { afterEach, describe, expect, it, vi } from 'vitest';

import { readInputMode } from '../src';

const media = (values: Record<string, boolean>): void => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: values[query] ?? false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList,
  );
};

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('data-uilo-touch');
  document.documentElement.removeAttribute('data-uilo-mobile');
});

describe('readInputMode', () => {
  it('粗指针 + 窄视口为紧凑触屏', () => {
    media({
      '(pointer: coarse)': true,
      '(hover: none)': true,
      '(max-width: 767px)': true,
    });
    expect(readInputMode()).toEqual({
      coarsePointer: true,
      noHover: true,
      compactTouch: true,
    });
  });

  it('粗指针 + 宽视口不切换紧凑触屏', () => {
    media({
      '(pointer: coarse)': true,
      '(hover: none)': true,
      '(max-width: 767px)': false,
    });
    expect(readInputMode()).toEqual({
      coarsePointer: true,
      noHover: true,
      compactTouch: false,
    });
  });

  it('data-uilo-touch 在细指针环境模拟触屏', () => {
    document.documentElement.setAttribute('data-uilo-touch', '');
    media({
      '(pointer: coarse)': false,
      '(hover: none)': false,
      '(max-width: 767px)': true,
    });
    expect(readInputMode()).toEqual({
      coarsePointer: true,
      noHover: true,
      compactTouch: true,
    });
  });

  it('data-uilo-touch 宽视口保持 coarse，但不进入手机紧凑模式', () => {
    document.documentElement.setAttribute('data-uilo-touch', '');
    media({
      '(pointer: coarse)': false,
      '(hover: none)': false,
      '(max-width: 767px)': false,
    });
    expect(readInputMode()).toEqual({
      coarsePointer: true,
      noHover: true,
      compactTouch: false,
    });
  });

  it('data-uilo-mobile=off 关闭移动增强', () => {
    document.documentElement.setAttribute('data-uilo-touch', '');
    document.documentElement.setAttribute('data-uilo-mobile', 'off');
    media({
      '(pointer: coarse)': true,
      '(hover: none)': true,
      '(max-width: 767px)': true,
    });
    expect(readInputMode()).toEqual({
      coarsePointer: false,
      noHover: false,
      compactTouch: false,
    });
  });
});
