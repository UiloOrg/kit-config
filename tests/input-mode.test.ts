import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { readInputMode, useInputMode } from '../src';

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

  it('matchMedia 不可用时回退细指针', () => {
    vi.stubGlobal('matchMedia', undefined);
    try {
      expect(readInputMode()).toEqual({
        coarsePointer: false,
        noHover: false,
        compactTouch: false,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('useInputMode', () => {
  it('响应根元素属性变化并在作用域销毁时清理监听', async () => {
    const listeners = new Map<string, (() => void)[]>();
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
          onchange: null,
          addEventListener: (_event: string, listener: () => void) => {
            const list = listeners.get(query) ?? [];
            list.push(listener);
            listeners.set(query, list);
          },
          removeEventListener: (_event: string, listener: () => void) => {
            const list = listeners.get(query) ?? [];
            listeners.set(
              query,
              list.filter((item) => item !== listener),
            );
          },
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );

    const captured: { mode?: ReturnType<typeof useInputMode> } = {};
    const Probe = defineComponent({
      setup() {
        captured.mode = useInputMode();
        return () => h('div', JSON.stringify(captured.mode?.value));
      },
    });
    const wrapper = mount(Probe);
    expect(captured.mode?.value.compactTouch).toBe(false);

    document.documentElement.setAttribute('data-uilo-touch', '');
    await vi.waitFor(() => {
      expect(captured.mode?.value.coarsePointer).toBe(true);
    });
    for (const query of ['(pointer: coarse)', '(hover: none)', '(max-width: 767px)']) {
      expect(listeners.get(query)?.length ?? 0).toBe(1);
    }

    document.documentElement.setAttribute('data-uilo-mobile', 'off');
    await vi.waitFor(() => {
      expect(captured.mode?.value.coarsePointer).toBe(false);
    });

    wrapper.unmount();
    const remaining = [...listeners.values()].flat();
    expect(remaining).toHaveLength(0);
    document.documentElement.removeAttribute('data-uilo-touch');
    document.documentElement.removeAttribute('data-uilo-mobile');
  });
});
