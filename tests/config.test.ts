import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';

import { getDefaultOverlayContainer } from '@uilo/kit-overlay';

import {
  UiloConfigProvider,
  defaultUiloConfig,
  enUS,
  mergeComponentDefaults,
  mergeConfig,
  useComponentDefaults,
  useComponentEvents,
  useComponentProps,
  useComponentSlots,
  useUiloConfig,
  useUiloLocale,
  zhCN,
} from '../src';

const Reader = defineComponent({
  setup() {
    const config = useUiloConfig();
    const { locale, localeName } = useUiloLocale();
    return () =>
      h(
        'div',
        `${localeName.value}|${locale.value.common.close}|${config.value.size}|${config.value.zIndex}`,
      );
  },
});

describe('全局配置', () => {
  it('未包裹 Provider 时使用默认值', () => {
    const wrapper = mount(Reader);
    expect(wrapper.text()).toBe('zh-CN|关闭|md|2000');
  });

  it('覆盖语言包与密度', () => {
    const wrapper = mount(UiloConfigProvider, {
      props: { config: { locale: enUS, localeName: 'en-US', size: 'lg' } },
      slots: { default: () => h(Reader) },
    });
    expect(wrapper.text()).toContain('en-US|Close|lg|2000');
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
      props: { config: { locale: enUS, localeName: 'en-US', zIndex: 3000 } },
      slots: {
        default: () =>
          h(UiloConfigProvider, { config: { size: 'sm' } }, { default: () => h(Reader) }),
      },
    });
    expect(wrapper.text()).toContain('en-US|Close|sm|3000');
  });

  it('默认配置是中文与 md', () => {
    expect(defaultUiloConfig.localeName).toBe('zh-CN');
    expect(defaultUiloConfig.locale.common.close).toBe('关闭');
    expect(defaultUiloConfig.size).toBe('md');
  });

  it('componentsDefault 默认为空', () => {
    expect(defaultUiloConfig.componentsDefault).toEqual({});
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

describe('全局浮层挂载点', () => {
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
  });

  it('表格内置无障碍文案随语言包切换', () => {
    expect(zhCN.table.selectAll).toBe('全选');
    expect(enUS.table.selectRow).toBe('Select row');
  });
});
