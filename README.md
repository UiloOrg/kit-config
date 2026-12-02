# Global config @uilo/kit-config

English | [简体中文](https://github.com/UiloOrg/kit-config/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

Global frontend configuration for Uilo: component defaults and built-in locale messages.

- Category：Foundations
- Since：0.1.1
- Repository：[UiloOrg/kit-config](https://github.com/UiloOrg/kit-config)
- Documentation：[uilo.dev/components/kit-config](https://uilo.dev/components/kit-config)

## Install

```bash
pnpm add @uilo/kit-config
```

## Usage

```vue
<script setup lang="ts">
import { UiloConfigProvider, enUS } from '@uilo/kit-config';
</script>

<template>
  <UiloConfigProvider :config="{ locale: enUS, localeName: 'en-US', size: 'md' }">
    <App />
  </UiloConfigProvider>
</template>
```

- `useUiloConfig()`: reads the merged global config; returns defaults without a provider.
- `useUiloLocale()`: reads the component locale messages and language tag; access messages as objects: `locale.common.close`.
- Component size defaults: explicit props > `componentsDefault` > `config.size`.

## Component defaults

Declare global defaults per component name; components read them via `useComponentProps('<ComponentName>', withDefaults(...))`:

```vue
<script setup lang="ts">
import { UiloConfigProvider } from '@uilo/kit-config';
</script>

<template>
  <UiloConfigProvider
    :config="{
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
    }"
  >
    <App />
  </UiloConfigProvider>
</template>
```

- Each component may define `props` / `events` / `slots`; all three are optional. `componentsDefault` defaults to an empty object `{}`, and unconfigured components and fields fall back to global `config` values or the component's built-in defaults.
- Priority: props passed explicitly on the instance > `componentsDefault.<Component>.props` > global `config` values such as `size`. Built-in component defaults are only a fallback when no global option exists, so `size: 'sm'` applies to every component and a single instance or component can override it with `md`.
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

## Built-in messages

`zhCN` is the single source and `enUS` mirrors its keys. Override with a full locale package or spread it:

```ts
import { UiloConfigProvider, enUS } from '@uilo/kit-config';

const custom = {
  ...enUS,
  common: { ...enUS.common, close: 'Dismiss' },
};
```

| Group        | Messages                  |
| ------------ | ------------------------- |
| `common`     | `close`, `clear`, `empty` |
| `pagination` | `previous`, `next`        |
| `tree`       | `expand`, `collapse`      |

Switching only the language tag picks the built-in package:

```ts
.use(UiloConfigProvider, { config: { localeName: 'en-US' } })
```

Use `@uilo/kit-i18n` for application copy; component built-in messages come from this locale package.

## Defaults

| Field               | Default |
| ------------------- | ------- |
| `locale`            | `zhCN`  |
| `localeName`        | `zh-CN` |
| `size`              | `md`    |
| `zIndex`            | `2000`  |
| `classPrefix`       | `u`     |
| `theme`             | `light` |
| `componentsDefault` | `{}`    |

## API

### Functions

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
mergeConfig(base: UiloConfig, overrides?: Partial<UiloConfig>): UiloConfig
```

| Parameter    | Type                  | Default | Description |
| ------------ | --------------------- | ------- | ----------- |
| `base`       | `UiloConfig`          | —       | —           |
| `overrides?` | `Partial<UiloConfig>` | `{}`    | —           |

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

#### `useUiloConfig`

```ts
useUiloConfig(): ComputedRef<UiloConfig>
```

**Returns**：`ComputedRef<UiloConfig>`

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

### Variables

| Variable            | Type                                    | Value | Description |
| ------------------- | --------------------------------------- | ----- | ----------- |
| `BUTTON_GROUP_KEY`  | `InjectionKey<ButtonGroupContext>`      | —     | —           |
| `zhCN`              | `UiloLocaleMessages`                    | —     | —           |
| `enUS`              | `UiloLocaleMessages`                    | —     | —           |
| `locales`           | `Record<string, UiloLocaleMessages>`    | —     | —           |
| `defaultUiloConfig` | `UiloConfig`                            | —     | —           |
| `UILO_CONFIG_KEY`   | `InjectionKey<ComputedRef<UiloConfig>>` | —     | —           |
| `FORM_CONTEXT_KEY`  | `InjectionKey<FormContext>`             | —     | —           |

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

#### `UiloSize`

```ts
'sm' | 'md' | 'lg';
```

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

#### `UiloTheme`

```ts
'light' | 'dark' | 'system';
```

#### `UiloLocaleMessages`

| Field         | Type                                                                                                                                                                                                                                      | Default | Description |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------- |
| `common`      | `{     close: string;     confirm: string;     cancel: string;     clear: string;     empty: string;     loading: string;     remove: string;     create: string;     increase: string;     decrease: string;     moreItems: string;   }` | `—`     | —           |
| `pagination`  | `{     previous: string;     next: string;     jumpTo: string;     page: string;     total: string;     itemsPerPage: string;   }`                                                                                                        | `—`     | —           |
| `tree`        | `{     expand: string;     collapse: string;   }`                                                                                                                                                                                         | `—`     | —           |
| `tabs`        | `{     showAll: string;     showLess: string;   }`                                                                                                                                                                                        | `—`     | —           |
| `upload`      | `{     click: string;     hint: string;     remove: string;   }`                                                                                                                                                                          | `—`     | —           |
| `image`       | `{     preview: string;   }`                                                                                                                                                                                                              | `—`     | —           |
| `table`       | `{     selectAll: string;     selectRow: string;   }`                                                                                                                                                                                     | `—`     | —           |
| `imageViewer` | `{     close: string;     prev: string;     next: string;     zoomIn: string;     zoomOut: string;     rotate: string;     reset: string;   }`                                                                                            | `—`     | —           |

#### `UiloConfig`

| Field               | Type                            | Default | Description |
| ------------------- | ------------------------------- | ------- | ----------- |
| `locale`            | `UiloLocaleMessages`            | `—`     | —           |
| `localeName`        | `string`                        | `—`     | —           |
| `size`              | `UiloSize`                      | `—`     | —           |
| `zIndex`            | `number`                        | `—`     | —           |
| `classPrefix`       | `string`                        | `—`     | —           |
| `theme`             | `UiloTheme`                     | `—`     | —           |
| `overlayContainer?` | `string \| HTMLElement \| null` | `—`     | —           |
| `tokens?`           | `TokenOverrides`                | `—`     | —           |
| `componentsDefault` | `UiloComponentDefaults`         | `—`     | —           |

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
