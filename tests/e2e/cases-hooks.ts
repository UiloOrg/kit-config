import { createApp, defineComponent, h, shallowRef } from 'vue';

import {
  UiloConfigProvider,
  createUiloConfig,
  readInputMode,
  useComponentEvents,
  useComponentProps,
  useComponentSize,
  useComponentSlots,
  useInputMode,
  useMobileMode,
  useUiloConfig,
  useUiloLocale,
  zhCN,
  type InputMode,
  type UiloConfigPatch,
} from '@uilo/kit-config';

import {
  mountText,
  resetRoot,
  waitForCondition,
  withProviderText,
  type LabCase,
} from './harness';

const ModeReader = defineComponent({
  props: { mobileMode: { type: String, default: undefined } },
  setup(props) {
    const { locale, localeName } = useUiloLocale();
    const mode = useMobileMode(
      () => props.mobileMode as 'auto' | 'popover' | 'sheet' | undefined,
    );
    return () =>
      h(
        'div',
        `${localeName.value}|${locale.value.common.close}|${locale.value.pagination.previous}|${mode.value}`,
      );
  },
});

const LocaleReader = defineComponent({
  setup() {
    const { locale, localeName } = useUiloLocale();
    const config = useUiloConfig();
    return () => h('div', `${localeName.value}|${locale.value.common.close}|${config.value.size}`);
  },
});

const SizeReader = defineComponent({
  props: { size: { type: String, default: undefined } },
  setup(props) {
    const size = useComponentSize(props, ['sm', 'md', 'lg'], 'SizeProbe');
    return () => h('div', size.value);
  },
});

const AnonymousSize = defineComponent({
  setup() {
    const size = useComponentSize({}, ['sm', 'md']);
    return () => h('div', size.value);
  },
});
(AnonymousSize as unknown as { __name?: string }).__name = undefined;

const UnknownSize = defineComponent({
  setup() {
    const size = useComponentSize({ size: 'xl' }, ['sm', 'lg'], 'UnknownProbe');
    return () => h('div', size.value);
  },
});

const PropsReader = defineComponent({
  props: {
    variant: { type: String, default: 'secondary' },
    labelPosition: { type: String, default: 'top' },
  },
  setup(props) {
    const resolved = useComponentProps('UButton', props);
    const events = useComponentEvents('UButton');
    const slots = useComponentSlots('UButton');
    return () =>
      h(
        'div',
        `${resolved.variant}|${resolved.labelPosition}|${events.value?.click ? 'event' : 'no-event'}|${slots.value?.default?.() ?? 'no-slot'}`,
      );
  },
});

const runLocaleMobile = (): string => {
  resetRoot();
  const plain = mountText(ModeReader);
  const plainText = plain.text;
  plain.unmount();
  const configured = withProviderText(
    {
      locale: zhCN,
      localeName: 'zh-CN',
      componentsDefault: { UPicker: { props: { mobileMode: 'sheet' } } },
    },
    () => h(ModeReader),
  );
  const explicit = withProviderText(
    { componentsDefault: { UPicker: { props: { mobileMode: 'sheet' } } } },
    () => h(ModeReader, { mobileMode: 'popover' }),
  );
  resetRoot();
  return `${plainText}|${configured}|${explicit}`;
};

const runSizeHooks = (): string => {
  resetRoot();
  const explicit = withProviderText(
    { componentsDefault: { SizeProbe: { props: { size: 'md' } } } },
    () => h(SizeReader, { size: 'lg' }),
  );
  const configured = withProviderText(
    { componentsDefault: { SizeProbe: { props: { size: 'lg' } } } },
    () => h(SizeReader),
  );
  const anonymous = mountText(AnonymousSize);
  const anonymousText = anonymous.text;
  anonymous.unmount();
  const unknown = mountText(UnknownSize);
  const unknownText = unknown.text;
  unknown.unmount();
  resetRoot();
  return `${explicit}|${configured}|${anonymousText}|${unknownText}`;
};

const runPropsHooks = (): string => {
  resetRoot();
  const plain = mountText(PropsReader);
  const plainText = plain.text;
  plain.unmount();
  const provider = withProviderText(
    {
      componentsDefault: {
        UButton: {
          props: { variant: 'danger' },
          events: { click: () => undefined },
          slots: { default: () => '默认内容' },
        },
      },
    },
    () => h(PropsReader, { 'data-probe': 'yes' }),
  );
  const kebab = withProviderText(
    { componentsDefault: { UButton: { props: { variant: 'danger' } } } },
    () => h(PropsReader, { 'label-position': 'left' }),
  );
  resetRoot();
  return `${plainText}|${provider}|${kebab}`;
};

const runProvider = async (): Promise<string> => {
  resetRoot();
  const defaultProvider = mountText(
    defineComponent({
      setup() {
        return () => h(UiloConfigProvider, {}, { default: () => h(LocaleReader) });
      },
    }),
  );
  const defaultText = defaultProvider.text;
  defaultProvider.unmount();

  const state = shallowRef<UiloConfigPatch>({ localeName: 'en-US', size: 'sm' });
  const Host = defineComponent({
    setup() {
      return () =>
        h(UiloConfigProvider, { config: state.value }, { default: () => h(LocaleReader) });
    },
  });
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(Host);
  app.mount(host);
  const initial = host.textContent ?? '';
  state.value = {
    localeName: 'zh-CN',
    size: 'lg',
    tokens: { 'radius-md': '8px' },
    componentsDefault: { UPicker: { props: { mobileMode: 'sheet' } } },
  };
  await waitForCondition(() => (host.textContent ?? '').includes('关闭'));
  const updated = host.textContent ?? '';
  app.unmount();
  host.remove();
  resetRoot();
  return `${defaultText}|${initial}|${updated}`;
};

const runInstall = (): string => {
  resetRoot();
  const Consumer = defineComponent({
    setup() {
      const config = useUiloConfig();
      return () => h('div', config.value.size);
    },
  });
  const config = createUiloConfig({ size: 'lg' });
  const app = createApp(Consumer);
  app.use(config);
  const host = document.createElement('div');
  document.body.appendChild(host);
  app.mount(host);
  const text = host.textContent ?? '';
  const styleAttr = document.documentElement.getAttribute('data-uilo-style') ?? '';
  app.unmount();
  config.dispose();
  const afterStyle = document.documentElement.hasAttribute('data-uilo-style');
  host.remove();
  resetRoot();
  return `${text}|${styleAttr}|${afterStyle}`;
};

const runInputSsr = (): string => {
  resetRoot();
  const windowTarget = window as unknown as {
    matchMedia?: (query: string) => MediaQueryList;
  };
  const originalMatchMedia = windowTarget.matchMedia;
  let noMedia = '';
  try {
    windowTarget.matchMedia = undefined;
    noMedia = JSON.stringify(readInputMode());
  } finally {
    windowTarget.matchMedia = originalMatchMedia;
  }
  resetRoot();
  return noMedia;
};

const runInputLive = async (): Promise<string> => {
  resetRoot();
  let read = (): Readonly<InputMode> => ({
    coarsePointer: false,
    noHover: false,
    compactTouch: false,
  });
  const Probe = defineComponent({
    setup() {
      const mode = useInputMode();
      read = () => mode.value;
      return () => h('div', JSON.stringify(mode.value));
    },
  });
  const mounted = mountText(Probe);
  const initial = mounted.text;
  const root = document.documentElement;
  root.setAttribute('data-uilo-touch', '');
  await waitForCondition(() => read().coarsePointer);
  const touched = JSON.stringify(read());
  root.setAttribute('data-uilo-mobile', 'off');
  await waitForCondition(() => !read().coarsePointer);
  const disabled = JSON.stringify(read());
  mounted.unmount();
  root.removeAttribute('data-uilo-touch');
  root.removeAttribute('data-uilo-mobile');
  resetRoot();
  return `${initial}|${touched}|${disabled}`;
};

export const hookCases: readonly LabCase[] = [
  { id: 'locale-mobile', label: '语言与移动模式', run: runLocaleMobile },
  { id: 'size-hooks', label: '尺寸 hooks', run: runSizeHooks },
  { id: 'props-hooks', label: 'props/事件/插槽 hooks', run: runPropsHooks },
  { id: 'provider', label: 'Provider 响应式', run: runProvider },
  { id: 'install', label: '插件安装', run: runInstall },
  { id: 'input-ssr', label: '输入模式回退', run: runInputSsr },
  { id: 'input-live', label: '输入模式响应', run: runInputLive },
];
