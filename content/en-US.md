Global frontend configuration for Uilo: application config instances, provider scopes, component defaults, and built-in locale messages.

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
