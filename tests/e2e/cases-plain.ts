import { getDefaultOverlayContainer } from '@uilo/kit-overlay';
import {
  createUiloConfig,
  defaultUiloConfig,
  mergeComponentDefault,
  mergeComponentDefaults,
  mergeConfig,
  zhCN,
} from '@uilo/kit-config';

import { resetRoot, type LabCase } from './harness';

const runPersist = (): string => {
  resetRoot();
  const root = document.documentElement;
  const key = 'uilo-e2e-config-theme';
  localStorage.removeItem(key);
  const config = createUiloConfig({}, { persistThemeKey: key });
  config.set({ theme: 'dark' });
  const afterDark = [
    localStorage.getItem(key),
    config.value.theme,
    root.dataset.theme,
    root.dataset.themePreference,
  ].join('|');
  config.set({ size: 'lg' });
  const afterSize = localStorage.getItem(key);
  config.reset();
  const afterReset = `${localStorage.getItem(key) ?? 'null'}|${config.value.theme}`;
  config.set({ theme: 'light' });
  const afterLight = localStorage.getItem(key);
  config.dispose();
  const afterDispose = localStorage.getItem(key) ?? 'null';
  localStorage.removeItem(key);
  resetRoot();
  return [afterDark, afterSize, afterReset, afterLight, afterDispose].join('|');
};

const withSetItemThrowOnce = (action: () => void): void => {
  const original = Storage.prototype.setItem;
  let calls = 0;
  Storage.prototype.setItem = (keyName: string, value: string): void => {
    calls += 1;
    if (calls === 1) throw new Error('set denied');
    original.call(localStorage, keyName, value);
  };
  try {
    action();
  } finally {
    Storage.prototype.setItem = original;
  }
};

const withRemoveItemThrowOnce = (action: () => void): void => {
  const original = Storage.prototype.removeItem;
  let calls = 0;
  Storage.prototype.removeItem = (keyName: string): void => {
    calls += 1;
    if (calls === 1) throw new Error('remove denied');
    original.call(localStorage, keyName);
  };
  try {
    action();
  } finally {
    Storage.prototype.removeItem = original;
  }
};

const runPersistThrow = (): string => {
  resetRoot();
  const key = 'uilo-e2e-config-throw';
  localStorage.removeItem(key);
  const config = createUiloConfig({}, { persistThemeKey: key });
  withSetItemThrowOnce(() => {
    config.set({ theme: 'dark' });
  });
  withRemoveItemThrowOnce(() => {
    config.reset();
  });
  config.dispose();
  const remaining = localStorage.getItem(key) ?? 'null';
  localStorage.removeItem(key);
  resetRoot();
  return `ok|${remaining}|${config.value.theme}`;
};

const runSnapshot = (): string => {
  resetRoot();
  const root = document.documentElement;
  root.dataset.theme = 'dark';
  root.dataset.themePreference = 'dark';
  root.dataset.brand = 'host-brand';
  root.setAttribute('data-uilo-style', 'global');
  root.style.setProperty('--uilo-radius-md', '2px');
  const overlay = document.createElement('div');
  document.body.appendChild(overlay);
  const config = createUiloConfig({
    theme: 'light',
    brand: 'acme',
    style: 'scoped',
    overlayContainer: overlay,
    tokens: { 'radius-md': '9px' },
  });
  const applied = [
    root.dataset.theme,
    root.dataset.brand,
    root.getAttribute('data-uilo-style'),
    root.style.getPropertyValue('--uilo-radius-md'),
    getDefaultOverlayContainer() === overlay,
  ].join('|');
  config.dispose();
  const restored = [
    root.dataset.theme,
    root.dataset.themePreference,
    root.dataset.brand,
    root.getAttribute('data-uilo-style'),
    root.style.getPropertyValue('--uilo-radius-md'),
    getDefaultOverlayContainer() === null,
  ].join('|');
  overlay.remove();
  resetRoot();
  return `${applied}|${restored}`;
};

const runResetBranches = (): string => {
  resetRoot();
  const host = document.createElement('div');
  host.style.setProperty('--uilo-radius-md', '2px');
  const overlay = document.createElement('div');
  document.body.appendChild(overlay);
  const parent = createUiloConfig({ tokens: { 'radius-md': '8px' } }, { root: host });
  const child = createUiloConfig(
    {
      theme: 'dark',
      brand: 'acme',
      style: 'global',
      overlayContainer: overlay,
      tokens: { 'gap-sm': '4px' },
    },
    { parent },
  );
  const applied = [
    host.dataset.theme,
    host.dataset.brand,
    host.getAttribute('data-uilo-style'),
    host.style.getPropertyValue('--uilo-gap-sm'),
    getDefaultOverlayContainer() === overlay,
  ].join('|');
  child.reset();
  const reset = [
    host.hasAttribute('data-theme'),
    host.hasAttribute('data-brand'),
    host.hasAttribute('data-uilo-style'),
    host.style.getPropertyValue('--uilo-gap-sm') || 'empty',
    host.style.getPropertyValue('--uilo-radius-md'),
    getDefaultOverlayContainer() === null,
  ].join('|');
  child.dispose();
  const afterChildDispose = host.style.getPropertyValue('--uilo-radius-md');
  parent.dispose();
  const restored = `${host.style.getPropertyValue('--uilo-radius-md')}|${
    getDefaultOverlayContainer() === null
  }`;
  overlay.remove();
  resetRoot();
  return `${applied}|${reset}|${afterChildDispose}|${restored}`;
};

const runSubscribe = (): string => {
  resetRoot();
  const config = createUiloConfig({ size: 'sm' });
  const initialSize = config.get().size;
  const log: string[] = [];
  const stop = config.subscribe((next, prev) => log.push(`${prev.size}->${next.size}`));
  config.set({ size: 'lg' });
  stop();
  config.set({ size: 'md' });
  config.dispose();
  config.dispose();
  const afterDispose = config.subscribe(() => undefined);
  afterDispose();
  config.set({ size: 'sm' });
  config.reset();
  resetRoot();
  return `${initialSize}|${log.join(',')}`;
};

const runMergeConfig = (): string => {
  resetRoot();
  const withTokens = mergeConfig(defaultUiloConfig, {
    size: 'sm',
    tokens: { 'radius-md': '8px' },
  });
  const withoutTokens = mergeConfig(defaultUiloConfig, { size: 'sm' });
  const switched = mergeConfig(defaultUiloConfig, { localeName: 'en-US' });
  const customLocale = mergeConfig(defaultUiloConfig, {
    localeName: 'zh-CN',
    locale: { ...zhCN, pagination: { ...zhCN.pagination, previous: '前一页' } },
  });
  const unknownLocale = mergeConfig(defaultUiloConfig, { localeName: 'fr-FR' });
  const removedToken = mergeConfig(defaultUiloConfig, {
    tokens: { 'radius-md': '8px', 'gap-sm': null },
  });
  const probe = createUiloConfig({ tokens: { 'gap-sm': undefined, 'radius-md': '6px' } });
  const tokenWithUndefined = probe.value.tokens?.['gap-sm'] ?? 'undefined';
  probe.dispose();
  resetRoot();
  return [
    withTokens.size,
    withTokens.tokens?.['radius-md'] ?? 'empty',
    withoutTokens.tokens === undefined ? 'no-tokens' : 'has-tokens',
    switched.locale.pagination.previous,
    customLocale.locale.pagination.previous,
    unknownLocale.locale.pagination.previous,
    removedToken.tokens?.['radius-md'] ?? 'empty',
    removedToken.tokens?.['gap-sm'] ?? 'removed',
    tokenWithUndefined,
  ].join('|');
};

type UnknownRecord = Record<string, unknown>;

const readRecord = (value: unknown): UnknownRecord | undefined =>
  value !== null && typeof value === 'object' ? (value as UnknownRecord) : undefined;

const readField = (record: UnknownRecord | undefined, key: string): unknown => record?.[key];

const readComponentParts = (value: unknown) => {
  const component = readRecord(value);
  return {
    props: readRecord(readField(component, 'props')),
    events: readRecord(readField(component, 'events')),
    slots: readRecord(readField(component, 'slots')),
  };
};

const readMergeDefaultsProbe = () => {
  resetRoot();
  const probe = createUiloConfig({
    componentsDefault: {
      UButton: { props: { variant: 'primary' } },
      UPicker: { props: { mobileMode: 'sheet' } },
    },
  });
  probe.set({
    componentsDefault: {
      UButton: { props: { block: true }, events: { click: () => undefined } },
    },
  });
  probe.set({ size: undefined });
  const mergedValue = probe.value.componentsDefault;
  probe.dispose();
  resetRoot();
  const button = readComponentParts(readField(readRecord(mergedValue), 'UButton'));
  return {
    variant: readField(button.props, 'variant'),
    block: readField(button.props, 'block'),
    clickType: typeof readField(button.events, 'click'),
  };
};

const readDefaultMergeCases = () => {
  const mergedOnly = mergeComponentDefault(undefined, { props: { variant: 'danger' } });
  const keptOnly = mergeComponentDefault({ props: { variant: 'primary' } }, undefined);
  const both = mergeComponentDefault(
    {
      props: { variant: 'primary' },
      events: { click: () => undefined },
      slots: { default: () => 'base' },
    },
    {
      props: { block: true },
      events: { opened: () => undefined },
      slots: { extra: () => 'override' },
    },
  );
  const defaults = mergeComponentDefaults(
    { UButton: { props: { variant: 'primary' } } },
    { UButton: { props: { block: true } } },
  );
  const merged = readComponentParts(mergedOnly);
  const kept = readComponentParts(keptOnly);
  const combined = readComponentParts(both);
  const defaultButton = readComponentParts(readField(readRecord(defaults), 'UButton'));
  return [
    readField(merged.props, 'variant'),
    readField(kept.props, 'variant'),
    readField(combined.props, 'variant'),
    readField(combined.props, 'block'),
    typeof readField(combined.events, 'click'),
    typeof readField(combined.events, 'opened'),
    typeof readField(combined.slots, 'default'),
    typeof readField(combined.slots, 'extra'),
    readField(defaultButton.props, 'variant'),
    readField(defaultButton.props, 'block'),
  ];
};

const runMergeDefaults = (): string => {
  const probe = readMergeDefaultsProbe();
  return [probe.variant, probe.block, ...readDefaultMergeCases(), probe.clickType].join('|');
};

export const plainCases: readonly LabCase[] = [
  { id: 'persist', label: '主题持久化', run: runPersist },
  { id: 'persist-throw', label: '持久化异常', run: runPersistThrow },
  { id: 'snapshot', label: '宿主快照恢复', run: runSnapshot },
  { id: 'reset-branches', label: '作用域重置分支', run: runResetBranches },
  { id: 'subscribe', label: '订阅与销毁', run: runSubscribe },
  { id: 'merge-config', label: '配置合并', run: runMergeConfig },
  { id: 'merge-defaults', label: '默认值合并', run: runMergeDefaults },
];
