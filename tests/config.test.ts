/* eslint-disable vue/one-component-per-file -- 测试内定义多个局部组件 */
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { createApp, defineComponent, h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getDefaultOverlayContainer } from '@uilo/kit-overlay';
import { getStyleMode } from '@uilo/kit-style';

import * as kitConfig from '../src';
import {
  UiloConfigProvider,
  createUiloConfig,
  defaultUiloConfig,
  enUS,
  mergeComponentDefaults,
  mergeConfig,
  resolveSize,
  uiloConfig,
  useComponentDefaults,
  useComponentEvents,
  useComponentProps,
  useComponentSize,
  useComponentSlots,
  useMobileMode,
  useUiloConfig,
  useUiloLocale,
  zhCN,
} from '../src';

const Reader = defineComponent({
  setup() {
    const config = useUiloConfig();
    const { locale, localeName } = useUiloLocale();
    return () => h('div', `${localeName.value}|${locale.value.common.close}|${config.value.size}`);
  },
});

const root = (): HTMLElement => document.documentElement;

const clearHost = (): void => {
  root().removeAttribute('data-uilo-style');
  root().removeAttribute('data-theme');
  root().removeAttribute('data-theme-preference');
  root().removeAttribute('data-brand');
  root().removeAttribute('style');
};

enableAutoUnmount(afterEach);

afterEach(() => {
  vi.restoreAllMocks();
  uiloConfig.reset();
  clearHost();
});

describe('全局配置', () => {
  it('未包裹 Provider 时使用默认值', () => {
    const wrapper = mount(Reader);
    expect(wrapper.text()).toBe('zh-CN|关闭|md');
  });

  it('覆盖语言包与密度', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { locale: enUS, localeName: 'en-US', size: 'lg' } },
      slots: { default: () => h(Reader) },
    });
    expect(wrapper.text()).toContain('en-US|Close|lg');
  });

  it('只切换语言标识时自动使用内置语言包', () => {
    const merged = mergeConfig(defaultUiloConfig, { localeName: 'en-US' });
    expect(merged.locale.pagination.previous).toBe('Previous page');
  });

  it('显式传递语言包时优先于语言标识', () => {
    const custom = {
      ...zhCN,
      pagination: { ...zhCN.pagination, previous: '前一页' },
    };
    const merged = mergeConfig(defaultUiloConfig, { locale: custom, localeName: 'zh-CN' });
    expect(merged.locale.pagination.previous).toBe('前一页');
  });

  it('嵌套 Provider 继承并覆盖', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { locale: enUS, localeName: 'en-US' } },
      slots: {
        default: () =>
          h(UiloConfigProvider, { config: { size: 'sm' } }, { default: () => h(Reader) }),
      },
    });
    expect(wrapper.text()).toContain('en-US|Close|sm');
  });

  it('默认配置是中文与 md', () => {
    expect(defaultUiloConfig.localeName).toBe('zh-CN');
    expect(defaultUiloConfig.locale.common.close).toBe('关闭');
    expect(defaultUiloConfig.size).toBe('md');
  });

  it('componentsDefault 默认为空', () => {
    expect(defaultUiloConfig.componentsDefault).toEqual({});
  });

  it('uiloConfig.set 在没有 Provider 时生效并可 reset', () => {
    uiloConfig.set({ size: 'sm', localeName: 'en-US' });
    const wrapper = mount(Reader);
    expect(wrapper.text()).toBe('en-US|Close|sm');
    uiloConfig.reset();
    expect(uiloConfig.value.size).toBe('md');
  });

  it('useUiloConfig 暴露作用域写法', () => {
    const config = createUiloConfig({ size: 'sm' });
    expect(config.value.size).toBe('sm');
    config.set({ size: 'lg' });
    expect(config.get().size).toBe('lg');
    config.reset();
    expect(config.value.size).toBe('md');
    config.dispose();
  });

  it('支持 app.use(config) 安装并注入最近实例', () => {
    const config = createUiloConfig({ size: 'lg' });
    const Consumer = defineComponent({
      setup() {
        const resolved = useUiloConfig();
        return () => h('div', resolved.value.size);
      },
    });
    const app = createApp(Consumer);
    app.use(config);
    const host = document.createElement('div');
    document.body.appendChild(host);
    app.mount(host);
    expect(host.textContent).toBe('lg');
    expect(getStyleMode()).toBe('scoped');
    app.unmount();
    config.dispose();
    host.remove();
  });
});

describe('组件级默认配置', () => {
  it('按组件与分区深合并', () => {
    const base = {
      UButton: { props: { variant: 'primary' as const }, events: { click: () => undefined } },
    };
    const merged = mergeComponentDefaults(base, {
      UButton: { props: { block: true } },
    });
    expect(merged.UButton?.props).toEqual({ variant: 'primary', block: true });
    expect(merged.UButton?.events?.click).toBe(base.UButton.events.click);
  });

  it('嵌套 Provider 继承并覆盖组件默认配置', () => {
    const Child = defineComponent({
      setup() {
        const defaults = useComponentDefaults('UButton');
        return () => h('div', String(defaults.value?.props?.variant ?? 'none'));
      },
    });
    const wrapper = mount(UiloConfigProvider, {
      props: {
        config: { componentsDefault: { UButton: { props: { variant: 'primary' } } } },
      },
      slots: {
        default: () =>
          h(
            UiloConfigProvider,
            { config: { componentsDefault: { UButton: { props: { block: true } } } } },
            { default: () => h(Child) },
          ),
      },
    });
    expect(wrapper.text()).toBe('primary');
  });

  it('useComponentProps 让全局默认值覆盖组件内置默认值', () => {
    const Reader = defineComponent({
      setup() {
        const props = useComponentProps('UButton', { variant: 'secondary', block: false });
        return () => h('div', `${props.variant}|${props.block}`);
      },
    });
    const wrapper = mount(UiloConfigProvider, {
      props: {
        config: { componentsDefault: { UButton: { props: { variant: 'danger', block: true } } } },
      },
      slots: { default: () => h(Reader) },
    });
    expect(wrapper.text()).toBe('danger|true');
  });

  it('父级显式传入的 props 优先于组件默认配置', () => {
    const Reader = defineComponent({
      props: { variant: { type: String, default: 'secondary' } },
      setup(props) {
        const resolved = useComponentProps('UButton', props);
        return () => h('div', resolved.variant);
      },
    });
    const wrapper = mount(UiloConfigProvider, {
      props: {
        config: { componentsDefault: { UButton: { props: { variant: 'danger' } } } },
      },
      slots: { default: () => h(Reader, { variant: 'ghost' }) },
    });
    expect(wrapper.text()).toBe('ghost');
  });

  it('useComponentEvents 与 useComponentSlots 读取默认配置', () => {
    const handler = () => undefined;
    const Reader = defineComponent({
      setup() {
        const events = useComponentEvents('UButton');
        const slots = useComponentSlots('UButton');
        return () => h('div', `${events.value?.click === handler}|${slots.value?.default?.()}`);
      },
    });
    const wrapper = mount(UiloConfigProvider, {
      props: {
        config: {
          componentsDefault: {
            UButton: { events: { click: handler }, slots: { default: () => '默认内容' } },
          },
        },
      },
      slots: { default: () => h(Reader) },
    });
    expect(wrapper.text()).toBe('true|默认内容');
  });

  it('允许某个组件默认配置为空', () => {
    const merged = mergeConfig(defaultUiloConfig, {
      componentsDefault: { UButton: {} },
    });
    expect(merged.componentsDefault.UButton).toEqual({});
  });
});

describe('配置实例与作用域', () => {
  it('subscribe 订阅有效配置变化', () => {
    const config = createUiloConfig({ size: 'sm' });
    const changes: string[] = [];
    const stop = config.subscribe((next, prev) => changes.push(`${prev.size}->${next.size}`));
    config.set({ size: 'lg' });
    stop();
    config.set({ size: 'md' });
    expect(changes).toEqual(['sm->lg']);
    config.dispose();
  });

  it('子作用域继承并可 reset 回退父级', () => {
    const parent = createUiloConfig({ size: 'sm' });
    const child = createUiloConfig({ size: 'lg' }, { parent });
    expect(child.value.size).toBe('lg');
    child.reset();
    expect(child.value.size).toBe('sm');
    child.dispose();
    parent.dispose();
  });

  it('父实例晚于子作用域注册时仍保持层级优先级', () => {
    const parent = createUiloConfig();
    const child = createUiloConfig({ theme: 'light' }, { parent });
    expect(root().dataset.theme).toBe('light');
    parent.set({ theme: 'dark' });
    expect(root().dataset.theme).toBe('light');
    child.dispose();
    expect(root().dataset.theme).toBe('dark');
    parent.dispose();
  });

  it('tokens 逐层合并并支持 null 移除父级覆盖', () => {
    const parent = createUiloConfig({ tokens: { 'radius-md': '8px' } });
    const child = createUiloConfig({ tokens: { 'radius-md': null } }, { parent });
    expect(child.value.tokens?.['radius-md']).toBeUndefined();
    child.dispose();
    expect(parent.value.tokens?.['radius-md']).toBe('8px');
    parent.dispose();
  });

  it('支持自定义根元素并在 dispose 后恢复', () => {
    const host = document.createElement('div');
    host.style.setProperty('--uilo-radius-md', '3px');
    const config = createUiloConfig({ tokens: { 'radius-md': '9px' } }, { root: host });
    expect(host.style.getPropertyValue('--uilo-radius-md')).toBe('9px');
    config.dispose();
    expect(host.style.getPropertyValue('--uilo-radius-md')).toBe('3px');
  });

  it('不在 config 包重新导出底层 setter', () => {
    for (const name of ['setTheme', 'setBrand', 'setTokens', 'applyTokens', 'setStyleMode']) {
      expect(name in kitConfig).toBe(false);
    }
  });
});

describe('Provider 响应式更新', () => {
  it('props.config 变化后重新计算', async () => {
    const Host = defineComponent({
      props: { config: { type: Object, required: true } },
      setup(props) {
        return () => h(UiloConfigProvider, { config: props.config }, { default: () => h(Reader) });
      },
    });
    const wrapper = mount(Host, { props: { config: { size: 'sm' } } });
    expect(wrapper.text()).toContain('|sm');
    await wrapper.setProps({ config: { size: 'lg' } });
    await nextTick();
    expect(wrapper.text()).toContain('|lg');
    wrapper.unmount();
  });

  it('父 Provider 主题变化会传递到子 Provider', async () => {
    const Host = defineComponent({
      props: { theme: { type: String, required: true } },
      setup(props) {
        return () =>
          h(
            UiloConfigProvider,
            { config: { theme: props.theme } },
            {
              default: () =>
                h(UiloConfigProvider, { config: {} }, { default: () => h('div', 'content') }),
            },
          );
      },
    });
    const wrapper = mount(Host, { props: { theme: 'dark' } });
    expect(root().dataset.theme).toBe('dark');
    await wrapper.setProps({ theme: 'light' });
    await nextTick();
    expect(root().dataset.theme).toBe('light');
    wrapper.unmount();
  });
});

describe('浮层与样式副作用', () => {
  it('Provider 可配置全局挂载点并在卸载后恢复', () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { overlayContainer: target } },
      slots: { default: () => h('div') },
    });
    expect(getDefaultOverlayContainer()).toBe(target);
    wrapper.unmount();
    expect(getDefaultOverlayContainer()).toBeNull();
    target.remove();
  });

  it('默认使用 scoped，不初始化宿主站点', () => {
    expect(defaultUiloConfig.style).toBe('scoped');
    const wrapper = mount(UiloConfigProvider, {
      props: { config: {} },
      slots: { default: () => h('div') },
    });
    expect(root().dataset.uiloStyle).toBe('scoped');
    wrapper.unmount();
    expect(root().hasAttribute('data-uilo-style')).toBe(false);
  });

  it('可在 config 中开启全局初始化并在卸载后恢复', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { style: 'global' } },
      slots: { default: () => h('div') },
    });
    expect(root().dataset.uiloStyle).toBe('global');
    wrapper.unmount();
    expect(root().hasAttribute('data-uilo-style')).toBe(false);
  });

  it('显式主题与品牌写入根元素并在卸载后恢复', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { theme: 'dark', brand: 'acme' } },
      slots: { default: () => h('div') },
    });
    expect(root().dataset.theme).toBe('dark');
    expect(root().dataset.brand).toBe('acme');
    wrapper.unmount();
    expect(root().hasAttribute('data-theme')).toBe(false);
    expect(root().hasAttribute('data-brand')).toBe(false);
  });

  it('未显式配置主题时不覆盖宿主主题', () => {
    root().dataset.theme = 'dark';
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { tokens: { 'radius-md': '8px' } } },
      slots: { default: () => h('div') },
    });
    expect(root().dataset.theme).toBe('dark');
    wrapper.unmount();
    expect(root().dataset.theme).toBe('dark');
  });

  it('tokens 在卸载后恢复宿主内联值', () => {
    root().style.setProperty('--uilo-radius-md', '2px');
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { tokens: { 'radius-md': '8px' } } },
      slots: { default: () => h('div') },
    });
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('8px');
    wrapper.unmount();
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('2px');
  });

  it('嵌套 tokens 覆盖后逐层回退', () => {
    const Child = defineComponent({
      setup() {
        return () =>
          h(
            UiloConfigProvider,
            { config: { tokens: { 'radius-md': '10px' } } },
            { default: () => h('div') },
          );
      },
    });
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { tokens: { 'radius-md': '8px' } } },
      slots: { default: () => h(Child) },
    });
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('10px');
    wrapper.unmount();
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('');
  });
});

describe('选择类移动模式', () => {
  const ModeReader = defineComponent({
    props: { mobileMode: { type: String, default: undefined } },
    setup(props) {
      const mode = useMobileMode(
        () => props.mobileMode as 'auto' | 'popover' | 'sheet' | undefined,
      );
      return () => h('div', mode.value);
    },
  });

  it('默认 auto，UPicker 配置统一生效', () => {
    const plain = mount(ModeReader);
    expect(plain.text()).toBe('auto');

    const wrapper = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { UPicker: { props: { mobileMode: 'sheet' } } } } },
      slots: { default: () => h(ModeReader) },
    });
    expect(wrapper.text()).toBe('sheet');
  });

  it('组件显式值优先于 UPicker 配置', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { UPicker: { props: { mobileMode: 'sheet' } } } } },
      slots: { default: () => h(ModeReader, { mobileMode: 'popover' }) },
    });
    expect(wrapper.text()).toBe('popover');
  });
});

describe('接口与语言包', () => {
  it('表格内置无障碍文案随语言包切换', () => {
    expect(zhCN.table.selectAll).toBe('全选');
    expect(enUS.table.selectRow).toBe('Select row');
  });

  it('set 是当前作用域修改，不泄漏到父级', () => {
    const parent = createUiloConfig({ size: 'sm' });
    const child = createUiloConfig({}, { parent });
    child.set({ size: 'lg' });
    expect(parent.value.size).toBe('sm');
    child.dispose();
    parent.dispose();
  });

  it('reset 清理当前作用域覆盖', () => {
    const config = createUiloConfig({ size: 'sm' });
    config.reset();
    expect(config.value.size).toBe('md');
    config.dispose();
  });
});

describe('覆盖率补齐', () => {
  it('persistThemeKey 写入 localStorage 并在 reset 与 dispose 时清理', () => {
    const key = 'uilo-theme-unit';
    localStorage.removeItem(key);
    const config = createUiloConfig({}, { persistThemeKey: key });
    config.set({ theme: 'dark' });
    expect(localStorage.getItem(key)).toBe('dark');
    config.set({ size: 'lg' });
    expect(localStorage.getItem(key)).toBe('dark');
    config.reset();
    expect(localStorage.getItem(key)).toBeNull();
    config.set({ theme: 'light' });
    expect(localStorage.getItem(key)).toBe('light');
    config.dispose();
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('localStorage 读写抛错时配置仍生效', () => {
    const key = 'uilo-theme-unit-throw';
    localStorage.removeItem(key);
    const config = createUiloConfig({}, { persistThemeKey: key });
    let setCalls = 0;
    const originalSet = Storage.prototype.setItem;
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation((name, value) => {
      setCalls += 1;
      if (setCalls === 1) throw new Error('set denied');
      originalSet.call(localStorage, name, value);
    });
    expect(() => config.set({ theme: 'dark' })).not.toThrow();
    setSpy.mockRestore();

    const originalRemove = Storage.prototype.removeItem;
    let removeCalls = 0;
    const removeSpy = vi
      .spyOn(Storage.prototype, 'removeItem')
      .mockImplementation((name) => {
        removeCalls += 1;
        if (removeCalls === 1) throw new Error('remove denied');
        originalRemove.call(localStorage, name);
      });
    expect(() => config.reset()).not.toThrow();
    removeSpy.mockRestore();
    config.dispose();
    localStorage.removeItem(key);
  });

  it('卸载时恢复宿主已有的主题、偏好、品牌与样式快照', () => {
    root().dataset.theme = 'dark';
    root().dataset.themePreference = 'dark';
    root().dataset.brand = 'host';
    root().setAttribute('data-uilo-style', 'global');
    root().style.setProperty('--uilo-radius-md', '2px');
    const wrapper = mount(UiloConfigProvider, {
      props: {
        config: { theme: 'light', brand: 'acme', tokens: { 'radius-md': '9px' } },
      },
      slots: { default: () => h('div') },
    });
    expect(root().dataset.theme).toBe('light');
    expect(root().dataset.brand).toBe('acme');
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('9px');
    wrapper.unmount();
    expect(root().dataset.theme).toBe('dark');
    expect(root().dataset.themePreference).toBe('dark');
    expect(root().dataset.brand).toBe('host');
    expect(root().getAttribute('data-uilo-style')).toBe('global');
    expect(root().style.getPropertyValue('--uilo-radius-md')).toBe('2px');
  });

  it('子作用域清除品牌、样式、浮层与 token 后恢复快照', () => {
    const host = document.createElement('div');
    host.style.setProperty('--uilo-radius-md', '2px');
    const target = document.createElement('div');
    document.body.appendChild(target);
    const parent = createUiloConfig({ tokens: { 'radius-md': '8px' } }, { root: host });
    const child = createUiloConfig(
      {
        brand: 'acme',
        style: 'global',
        overlayContainer: target,
        tokens: { 'gap-sm': '4px' },
      },
      { parent },
    );
    expect(host.dataset.brand).toBe('acme');
    expect(host.getAttribute('data-uilo-style')).toBe('global');
    expect(getDefaultOverlayContainer()).toBe(target);
    expect(host.style.getPropertyValue('--uilo-gap-sm')).toBe('4px');
    child.reset();
    expect(host.hasAttribute('data-brand')).toBe(false);
    expect(host.hasAttribute('data-uilo-style')).toBe(false);
    expect(getDefaultOverlayContainer()).toBeNull();
    expect(host.style.getPropertyValue('--uilo-gap-sm')).toBe('');
    expect(host.style.getPropertyValue('--uilo-radius-md')).toBe('8px');
    child.dispose();
    parent.dispose();
    expect(host.style.getPropertyValue('--uilo-radius-md')).toBe('2px');
    target.remove();
  });

  it('resolveSize 支持命中、回退 md 与回退首项', () => {
    expect(resolveSize('sm', ['sm', 'md', 'lg'])).toBe('sm');
    expect(resolveSize('xl', ['sm', 'md', 'lg'])).toBe('md');
    expect(resolveSize('xl', ['sm', 'lg'])).toBe('sm');
  });

  it('useComponentSize 解析显式属性、组件默认与全局尺寸', () => {
    const Sized = defineComponent({
      props: { size: { type: String, default: undefined } },
      setup(props) {
        const size = useComponentSize(props, ['sm', 'md', 'lg'], 'SizeProbe');
        return () => h('div', size.value);
      },
    });
    const explicit = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { SizeProbe: { props: { size: 'md' } } } } },
      slots: { default: () => h(Sized, { size: 'lg' }) },
    });
    expect(explicit.text()).toBe('lg');
    explicit.unmount();

    const configured = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { SizeProbe: { props: { size: 'lg' } } } } },
      slots: { default: () => h(Sized) },
    });
    expect(configured.text()).toBe('lg');
    configured.unmount();

    uiloConfig.set({ size: 'sm' });
    const global = mount(Sized);
    expect(global.text()).toBe('sm');
    global.unmount();
    uiloConfig.reset();
  });

  it('useComponentSize 无组件名时使用全局尺寸并收敛未知值', () => {
    const Anonymous = defineComponent({
      setup() {
        const size = useComponentSize({}, ['sm', 'md']);
        return () => h('div', size.value);
      },
    });
    (Anonymous as unknown as { __name?: string }).__name = undefined;
    const fallback = mount(Anonymous);
    expect(fallback.text()).toBe('md');
    fallback.unmount();

    const Unknown = defineComponent({
      setup() {
        const size = useComponentSize({ size: 'xl' }, ['sm', 'lg'], 'UnknownProbe');
        return () => h('div', size.value);
      },
    });
    const unknown = mount(Unknown);
    expect(unknown.text()).toBe('sm');
    unknown.unmount();
  });

  it('useComponentProps 处理缺失默认值与 kebab-case 显式属性', () => {
    const PropsReader = defineComponent({
      props: {
        variant: { type: String, default: 'secondary' },
        block: { type: Boolean, default: false },
      },
      setup(props) {
        const resolved = useComponentProps('UButton', props);
        return () => h('div', `${resolved.variant}|${resolved.block}`);
      },
    });
    const plain = mount(PropsReader);
    expect(plain.text()).toBe('secondary|false');
    plain.unmount();

    const provider = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { UButton: { props: { variant: 'danger' } } } } },
      slots: { default: () => h(PropsReader, { 'data-marker': 'yes' }) },
    });
    expect(provider.text()).toBe('danger|false');
    provider.unmount();

    const kebab = mount(UiloConfigProvider, {
      props: { config: { componentsDefault: { UButton: { props: { variant: 'danger' } } } } },
      slots: { default: () => h(PropsReader, { variant: 'ghost' }) },
    });
    expect(kebab.text()).toBe('ghost|false');
    kebab.unmount();
  });
});
