Global frontend configuration for Uilo: component defaults and built-in locale messages.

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
