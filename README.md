# @uilo/kit-config

English | [简体中文](https://github.com/UiloOrg/kit-config/blob/main/README.zh-CN.md)

Global frontend configuration for Uilo: component defaults and built-in locale messages.

- Documentation: [uilo.dev/components/kit-config](https://uilo.dev/components/kit-config)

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
