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

```ts
import { UiloConfigProvider, enUS } from '@uilo/kit-config';
import { createApp } from 'vue';

createApp(App)
  .use(UiloConfigProvider, {
    config: {
      locale: enUS,
      localeName: 'en-US',
      size: 'md',
    },
  })
  .mount('#app');
```

- `useUiloConfig()`: reads the merged global config; returns defaults without a provider.
- `useUiloLocale()`: reads the component locale messages and language tag; access messages as objects: `locale.common.close`.
- Components read defaults from `config.size`; explicit props take precedence.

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

| Field         | Default |
| ------------- | ------- |
| `locale`      | `zhCN`  |
| `localeName`  | `zh-CN` |
| `size`        | `md`    |
| `zIndex`      | `2000`  |
| `classPrefix` | `u`     |
| `theme`       | `light` |

## API

### Functions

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
useComponentSize<T extends string>(props: { size?: string | undefined }, allowed: readonly T[]): ComputedRef<T>
```

| Parameter | Type                             | Default | Description |
| --------- | -------------------------------- | ------- | ----------- |
| `props`   | `{ size?: string \| undefined }` | —       | —           |
| `allowed` | `readonly T[]`                   | —       | —           |

**Returns**：`ComputedRef<T>`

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

#### `UiloTheme`

```ts
'light' | 'dark' | 'system';
```

#### `UiloLocaleMessages`

| Field         | Type                                                                                                                                                                                          | Default | Description |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------- |
| `common`      | `{     close: string;     confirm: string;     cancel: string;     clear: string;     empty: string;     loading: string;     remove: string;     create: string;     moreItems: string;   }` | `—`     | —           |
| `pagination`  | `{     previous: string;     next: string;     jumpTo: string;     page: string;     total: string;     itemsPerPage: string;   }`                                                            | `—`     | —           |
| `tree`        | `{     expand: string;     collapse: string;   }`                                                                                                                                             | `—`     | —           |
| `tabs`        | `{     showAll: string;     showLess: string;   }`                                                                                                                                            | `—`     | —           |
| `upload`      | `{     click: string;     hint: string;     remove: string;   }`                                                                                                                              | `—`     | —           |
| `image`       | `{     preview: string;   }`                                                                                                                                                                  | `—`     | —           |
| `table`       | `{     selectAll: string;     selectRow: string;   }`                                                                                                                                         | `—`     | —           |
| `imageViewer` | `{     close: string;     prev: string;     next: string;     zoomIn: string;     zoomOut: string;     rotate: string;     reset: string;   }`                                                | `—`     | —           |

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
