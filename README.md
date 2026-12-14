<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# Global config @uilo/kit-config

English | [简体中文](https://github.com/UiloOrg/kit-config/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

Global frontend configuration for Uilo: application config instances, provider scopes, component defaults, and built-in locale messages.

- Category: Commons
- Since: 0.1.4
- Repository: [UiloOrg/kit-config](https://github.com/UiloOrg/kit-config)
- Documentation: [uiloorg.github.io/kit/components/kit-config](https://uiloorg.github.io/kit/components/kit-config)

## Install

```bash
pnpm add @uilo/kit-config
```

## Usage

Create a config instance at the app entry and install it:

```ts
import { createUiloConfig } from '@uilo/kit-config';

const config = createUiloConfig(
  { localeName: 'zh-CN', size: 'md' },
  { persistThemeKey: 'uilo-theme' },
);

app.use(config);
```

Change the current scope at runtime:

```ts
config.set({ theme: 'dark' });
config.set({ tokens: { 'radius-md': '8px' } });
config.reset();
```

The default instance is available before any installation:

```ts
import { uiloConfig } from '@uilo/kit-config';

uiloConfig.set({ size: 'sm' });
```

Use a provider for local overrides; unmounting restores the parent scope automatically:

```vue
<script setup lang="ts">
import { UiloConfigProvider } from '@uilo/kit-config';
</script>

<template>
  <UiloConfigProvider :config="{ size: 'sm' }">
    <App />
  </UiloConfigProvider>
</template>
```

- `useUiloConfig()`: reads the nearest config instance; `config.value` returns the effective config, while `config.set` / `config.reset` update the current scope.
- `useUiloLocale()`: reads the component locale messages and language tag; access messages as objects: `locale.common.close`.
- Component size defaults: explicit props > `componentsDefault` > `config.size`.

## Component defaults

Declare global defaults per component name; components read them via `useComponentProps('<ComponentName>', withDefaults(...))`:

```ts
config.set({
  componentsDefault: {
    UButton: {
      props: { variant: 'primary', size: 'sm' },
    },
    UInput: {
      props: { clearable: true },
      events: {
        clear: () => console.log('cleared'),
      },
      slots: {
        default: () => 'Search',
      },
    },
  },
});
```

- Each component may define `props` / `events` / `slots`; all three are optional. `componentsDefault` defaults to an empty object `{}`, and unconfigured components and fields fall back to global config values or the component's built-in defaults.
- Priority: props passed explicitly on the instance > `componentsDefault.<Component>.props` > global `config` values such as `size`. Built-in component defaults are only a fallback when no global option exists, so `size: 'sm'` applies to every component and a single instance or component can override it with `md`.
- Picker mobile mode is shared through `componentsDefault.UPicker.props.mobileMode` (`auto` / `popover` / `sheet`); an explicit component `mobileMode` wins, resolved by `useMobileMode`.
- `events`: default handlers that still run when the instance does not listen to the event.
- `slots`: default content used when the instance does not provide a slot of the same name; an explicitly passed slot wins.
- Type hints: component packages augment `UiloComponentDefaults` via `declare module '@uilo/kit-config'` to get props / events / slots type hints under `componentsDefault.<Component>`; un-augmented component names can still be written but have no hints.

```ts
declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UButton: UiloComponentDefault<UButtonProps, UButtonEmits, UButtonSlots>;
  }
}
```

## Styles and theme

Base styles only affect Uilo components by default and leave the host site untouched. Opt into site-wide initialization explicitly:

```ts
config.set({ style: 'global' });
```

- `style`: `scoped` (default, components only) or `global` (site-wide reset and typography). The implementation and default come from `@uilo/kit-style`.
- `theme`: `light` / `dark` / `system`; when set explicitly it writes `data-theme`, and `system` follows the OS. Pass `persistThemeKey` when creating the instance to persist the preference in `localStorage`. The values are shared with `ThemePreference` from `@uilo/kit-tokens`.
- `brand`: brand identifier written to `data-brand`; `null` restores the default brand.
- `tokens`: unified token overrides; keys may omit the `--uilo-` prefix, and `null` removes that key from the current scope.

All runtime writes go through the config instance. The low-level helpers in `@uilo/kit-tokens`, `@uilo/kit-style`, and `@uilo/kit-overlay` remain available, but application-level configuration should use this package.

## Built-in messages

`zhCN` is the single source and `enUS` mirrors its keys. Override with a full locale package or spread it:

```ts
import { uiloConfig, zhCN } from '@uilo/kit-config';

const custom = {
  ...zhCN,
  common: { ...zhCN.common, close: 'Dismiss' },
};

uiloConfig.set({ locale: custom, localeName: 'zh-CN' });
```

| Group        | Messages                  |
| ------------ | ------------------------- |
| `common`     | `close`, `clear`, `empty` |
| `pagination` | `previous`, `next`        |
| `tree`       | `expand`, `collapse`      |

Switching only the language tag picks the built-in package:

```ts
uiloConfig.set({ localeName: 'en-US' });
```

Use `@uilo/kit-i18n` for application copy; component built-in messages come from this locale package.

## Defaults

| Field               | Default  |
| ------------------- | -------- |
| `locale`            | `zhCN`   |
| `localeName`        | `zh-CN`  |
| `size`              | `md`     |
| `classPrefix`       | `u`      |
| `theme`             | `light`  |
| `brand`             | `null`   |
| `style`             | `scoped` |
| `componentsDefault` | `{}`     |

## API

### Functions

#### `createUiloConfig`

```ts
createUiloConfig(initial?: UiloConfigPatch, options?: UiloConfigOptions): UiloConfigApi
```

| Parameter  | Type                | Default | Description |
| ---------- | ------------------- | ------- | ----------- |
| `initial?` | `UiloConfigPatch`   | `{}`    | —           |
| `options?` | `UiloConfigOptions` | `{}`    | —           |

**Returns**：`UiloConfigApi`

#### `useUiloConfig`

```ts
useUiloConfig(): UiloConfigApi
```

**Returns**：`UiloConfigApi`

#### `mergeComponentDefault`

```ts
mergeComponentDefault(base: UiloComponentDefault | undefined, overrides: UiloComponentDefault | undefined): UiloComponentDefault
```

| Parameter   | Type                                | Default | Description |
| ----------- | ----------------------------------- | ------- | ----------- |
| `base`      | `UiloComponentDefault \| undefined` | —       | —           |
| `overrides` | `UiloComponentDefault \| undefined` | —       | —           |

**Returns**：`UiloComponentDefault`

#### `mergeComponentDefaults`

```ts
mergeComponentDefaults(base?: UiloComponentDefaults, overrides?: UiloComponentDefaults): UiloComponentDefaults
```

| Parameter    | Type                    | Default | Description |
| ------------ | ----------------------- | ------- | ----------- |
| `base?`      | `UiloComponentDefaults` | `{}`    | —           |
| `overrides?` | `UiloComponentDefaults` | `{}`    | —           |

**Returns**：`UiloComponentDefaults`

#### `mergeConfig`

```ts
mergeConfig(base: UiloConfig, overrides?: UiloConfigPatch): UiloConfig
```

| Parameter    | Type              | Default | Description |
| ------------ | ----------------- | ------- | ----------- |
| `base`       | `UiloConfig`      | —       | —           |
| `overrides?` | `UiloConfigPatch` | `{}`    | —           |

**Returns**：`UiloConfig`

#### `resolveSize`

```ts
resolveSize<T extends string>(size: string, allowed: readonly T[]): T
```

| Parameter | Type           | Default | Description |
| --------- | -------------- | ------- | ----------- |
| `size`    | `string`       | —       | —           |
| `allowed` | `readonly T[]` | —       | —           |

**Returns**：`T`

#### `useUiloLocale`

```ts
useUiloLocale();
```

**Returns**：`void`

#### `useComponentSize`

```ts
useComponentSize<T extends string>(props: { size?: string | undefined }, allowed: readonly T[], componentName?: string): ComputedRef<T>
```

| Parameter        | Type                             | Default | Description |
| ---------------- | -------------------------------- | ------- | ----------- |
| `props`          | `{ size?: string \| undefined }` | —       | —           |
| `allowed`        | `readonly T[]`                   | —       | —           |
| `componentName?` | `string`                         | —       | —           |

**Returns**：`ComputedRef<T>`

#### `useComponentDefaults`

```ts
useComponentDefaults<K extends string>(name: K): ComputedRef<ComponentDefaultByName<K> | undefined>
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `name`    | `K`  | —       | —           |

**Returns**：`ComputedRef<ComponentDefaultByName<K> | undefined>`

#### `useMobileMode`

```ts
useMobileMode(mode?: () => MobileMode | undefined): ComputedRef<MobileMode>
```

| Parameter | Type                            | Default | Description |
| --------- | ------------------------------- | ------- | ----------- |
| `mode?`   | `() => MobileMode \| undefined` | —       | —           |

**Returns**：`ComputedRef<MobileMode>`

#### `useComponentProps`

```ts
useComponentProps<P extends object>(name: string, props: P): P
```

| Parameter | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `name`    | `string` | —       | —           |
| `props`   | `P`      | —       | —           |

**Returns**：`P`

#### `useComponentEvents`

```ts
useComponentEvents<K extends string>(name: K)
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `name`    | `K`  | —       | —           |

**Returns**：`void`

#### `useComponentSlots`

```ts
useComponentSlots<K extends string>(name: K)
```

| Parameter | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `name`    | `K`  | —       | —           |

**Returns**：`void`

#### `readInputMode`

```ts
readInputMode(): InputMode
```

**Returns**：`InputMode`

#### `useInputMode`

```ts
useInputMode(): Readonly<Ref<InputMode>>
```

**Returns**：`Readonly<Ref<InputMode>>`

### Variables

| Variable            | Type                                 | Value | Description |
| ------------------- | ------------------------------------ | ----- | ----------- |
| `BUTTON_GROUP_KEY`  | `InjectionKey<ButtonGroupContext>`   | —     | —           |
| `UILO_CONFIG_KEY`   | `InjectionKey<UiloConfigApi>`        | —     | —           |
| `uiloConfig`        | `UiloConfigApi`                      | —     | —           |
| `zhCN`              | `UiloLocaleMessages`                 | —     | —           |
| `enUS`              | `UiloLocaleMessages`                 | —     | —           |
| `locales`           | `Record<string, UiloLocaleMessages>` | —     | —           |
| `defaultUiloConfig` | `UiloConfig`                         | —     | —           |
| `FORM_CONTEXT_KEY`  | `InjectionKey<FormContext>`          | —     | —           |

### Type definitions

#### `ButtonGroupSize`

```ts
'sm' | 'md' | 'lg';
```

#### `ButtonGroupVariant`

```ts
'primary' | 'secondary' | 'ghost' | 'danger';
```

#### `ButtonGroupContext`

| Field     | Type                                           | Default | Description |
| --------- | ---------------------------------------------- | ------- | ----------- |
| `size`    | `ComputedRef<ButtonGroupSize>`                 | `—`     | —           |
| `variant` | `ComputedRef<ButtonGroupVariant \| undefined>` | `—`     | —           |

#### `UiloConfigOptions`

| Field              | Type            | Default | Description |
| ------------------ | --------------- | ------- | ----------- |
| `root?`            | `HTMLElement`   | `—`     | —           |
| `persistThemeKey?` | `string`        | `—`     | —           |
| `parent?`          | `UiloConfigApi` | `—`     | —           |

#### `UiloConfigApi`

| Field       | Type                   | Default | Description |
| ----------- | ---------------------- | ------- | ----------- |
| `value`     | `Readonly<UiloConfig>` | `—`     | —           |
| `get`       | `Readonly<UiloConfig>` | `—`     | —           |
| `set`       | `void`                 | `—`     | —           |
| `reset`     | `void`                 | `—`     | —           |
| `dispose`   | `void`                 | `—`     | —           |
| `subscribe` | `() => void`           | `—`     | —           |
| `install`   | `void`                 | `—`     | —           |

#### `UiloSize`

```ts
'sm' | 'md' | 'lg';
```

#### `MobileMode`

```ts
'auto' | 'popover' | 'sheet';
```

#### `UPickerProps`

| Field         | Type         | Default  | Description |
| ------------- | ------------ | -------- | ----------- |
| `mobileMode?` | `MobileMode` | `'auto'` | —           |

#### `UiloComponentEventHandlers`

```ts
{
  [K in keyof TEvents]?: TEvents[K] extends readonly unknown[]
    ? (...args: TEvents[K]) => void
    : (...args: unknown[]) => void;
}
```

#### `UiloComponentDefault`

| Field     | Type                                 | Default | Description |
| --------- | ------------------------------------ | ------- | ----------- |
| `props?`  | `Partial<TProps>`                    | `—`     | —           |
| `events?` | `UiloComponentEventHandlers<TEmits>` | `—`     | —           |
| `slots?`  | `Partial<TSlots>`                    | `—`     | —           |

#### `UiloComponentDefaults`

| Field      | Type                                 | Default | Description |
| ---------- | ------------------------------------ | ------- | ----------- |
| `UPicker?` | `UiloComponentDefault<UPickerProps>` | `—`     | —           |

#### `UiloTheme`

```ts
ThemePreference;
```

#### `UiloLocaleMessages`

| Field         | Type                                                                                                                                                                                                                                                                                                                      | Default | Description |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------- |
| `common`      | `{     close: string;     confirm: string;     cancel: string;     clear: string;     back: string;     empty: string;     loading: string;     remove: string;     create: string;     increase: string;     decrease: string;     moreItems: string;     select: string;     search: string;     collapse: string;   }` | `—`     | —           |
| `pagination`  | `{     previous: string;     next: string;     jumpTo: string;     page: string;     total: string;     itemsPerPage: string;   }`                                                                                                                                                                                        | `—`     | —           |
| `tree`        | `{     expand: string;     collapse: string;   }`                                                                                                                                                                                                                                                                         | `—`     | —           |
| `tabs`        | `{     showAll: string;     showLess: string;   }`                                                                                                                                                                                                                                                                        | `—`     | —           |
| `upload`      | `{     click: string;     hint: string;     remove: string;   }`                                                                                                                                                                                                                                                          | `—`     | —           |
| `image`       | `{     preview: string;   }`                                                                                                                                                                                                                                                                                              | `—`     | —           |
| `table`       | `{     selectAll: string;     selectRow: string;     sort: string;   }`                                                                                                                                                                                                                                                   | `—`     | —           |
| `imageViewer` | `{     close: string;     prev: string;     next: string;     zoomIn: string;     zoomOut: string;     rotate: string;     reset: string;   }`                                                                                                                                                                            | `—`     | —           |

#### `UiloConfig`

| Field               | Type                            | Default | Description |
| ------------------- | ------------------------------- | ------- | ----------- |
| `locale`            | `UiloLocaleMessages`            | `—`     | —           |
| `localeName`        | `string`                        | `—`     | —           |
| `size`              | `UiloSize`                      | `—`     | —           |
| `classPrefix`       | `string`                        | `—`     | —           |
| `theme`             | `UiloTheme`                     | `—`     | —           |
| `brand?`            | `string \| null`                | `—`     | —           |
| `style`             | `UiloStyleMode`                 | `—`     | —           |
| `overlayContainer?` | `string \| HTMLElement \| null` | `—`     | —           |
| `tokens?`           | `TokenOverrides`                | `—`     | —           |
| `componentsDefault` | `UiloComponentDefaults`         | `—`     | —           |

#### `UiloConfigPatch`

```ts
Omit<Partial<UiloConfig>, 'tokens'> & {
  tokens?: SetTokenOverrides;
}
```

#### `FormLabelPosition`

```ts
'top' | 'left' | 'inline';
```

#### `FormLabelAlign`

```ts
'left' | 'right';
```

#### `FormContext`

| Field           | Type                | Default | Description |
| --------------- | ------------------- | ------- | ----------- |
| `labelPosition` | `FormLabelPosition` | `—`     | —           |
| `labelWidth?`   | `string \| number`  | `—`     | —           |
| `labelAlign`    | `FormLabelAlign`    | `—`     | —           |

#### `InputMode`

| Field           | Type      | Default | Description |
| --------------- | --------- | ------- | ----------- |
| `coarsePointer` | `boolean` | `—`     | —           |
| `noHover`       | `boolean` | `—`     | —           |
| `compactTouch`  | `boolean` | `—`     | —           |
