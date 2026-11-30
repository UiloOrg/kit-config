import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';

import { getDefaultOverlayContainer } from '@uilo/kit-overlay';

import {
  UiloConfigProvider,
  defaultUiloConfig,
  enUS,
  mergeConfig,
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
