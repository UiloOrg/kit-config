Uilo 前端全局配置：应用级配置实例、Provider 子作用域、组件默认值与内置文案语言包。

## 使用

应用入口创建配置实例并安装：

```ts
import { createUiloConfig } from '@uilo/kit-config';

const config = createUiloConfig(
  { localeName: 'zh-CN', size: 'md' },
  { persistThemeKey: 'uilo-theme' },
);

app.use(config);
```

运行时修改当前作用域：

```ts
config.set({ theme: 'dark' });
config.set({ tokens: { 'radius-md': '8px' } });
config.reset();
```

没有安装实例时也可以使用默认实例：

```ts
import { uiloConfig } from '@uilo/kit-config';

uiloConfig.set({ size: 'sm' });
```

局部覆盖使用 Provider，卸载后自动回退到父级：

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

- `useUiloConfig()`：读取最近的配置实例；`config.value` 读取有效配置，`config.set` / `config.reset` 修改当前作用域。
- `useUiloLocale()`：读取组件语言包与语言标识，按对象访问文案：`locale.common.close`。
- 组件尺寸默认值：显式 props > `componentsDefault` > `config.size`。

## 组件默认值

按组件名统一声明全局默认值，组件通过 `useComponentProps('<组件名>', withDefaults(...))` 读取：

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
        default: () => '搜索',
      },
    },
  },
});
```

- 每个组件都可写 `props` / `events` / `slots`，三者均可省略；`componentsDefault` 默认为空对象 `{}`，未配置的组件与字段回退到全局配置或组件内置默认值。
- 优先级：组件实例显式传入的 props > `componentsDefault.<组件名>.props` > 全局 `config` 配置（如 `size`）。组件内置默认值只在没有全局配置项时兜底；因此 `size: 'sm'` 会对所有组件生效，个别组件或实例再显式传 `md` 即可覆盖。
- 选择类组件的移动模式统一用 `componentsDefault.UPicker.props.mobileMode`（`auto` / `popover` / `sheet`），组件显式 `mobileMode` 优先；由 `useMobileMode` 解析。
- `events`：组件实例未监听时仍会执行的默认处理器。
- `slots`：组件实例未提供同名插槽时使用的默认内容；父级传了同名插槽则以父级为准。
- 类型提示：组件包通过 `declare module '@uilo/kit-config'` 增强 `UiloComponentDefaults`，在 `componentsDefault.<组件名>` 下获得 props / events / slots 的类型提示；未增强的组件名仍可写入，但无类型提示。

```ts
declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UButton: UiloComponentDefault<UButtonProps, UButtonEmits, UButtonSlots>;
  }
}
```

## 样式与主题

初始化样式默认只作用于 Uilo 组件，不改变宿主站点；需要全站初始化时显式开启：

```ts
config.set({ style: 'global' });
```

- `style`：`scoped`（默认，仅组件）或 `global`（整站 reset 与排版）。实现与默认值由 `@uilo/kit-style` 提供。
- `theme`：`light` / `dark` / `system`；显式设置时写入 `data-theme`，`system` 跟随系统。创建实例时传 `persistThemeKey` 会把偏好写入 `localStorage`。取值与 `@uilo/kit-tokens` 的 `ThemePreference` 同源。
- `brand`：品牌标识，写入 `data-brand`；`null` 恢复默认品牌。
- `tokens`：统一 token 覆盖，键可省略 `--uilo-` 前缀；值为 `null` 时移除当前作用域该键的覆盖。

所有运行时写入都经由配置实例；`@uilo/kit-tokens`、`@uilo/kit-style`、`@uilo/kit-overlay` 的底层函数仍可单独使用，但应用级配置优先使用本包。

## 内置文案

`zhCN` 是唯一源，`enUS` 与其键一一对应；覆盖时传完整语言包或按需展开：

```ts
import { uiloConfig, zhCN } from '@uilo/kit-config';

const custom = {
  ...zhCN,
  common: { ...zhCN.common, close: '知道了' },
};

uiloConfig.set({ locale: custom, localeName: 'zh-CN' });
```

| 分组         | 文案                      |
| ------------ | ------------------------- |
| `common`     | `close`、`clear`、`empty` |
| `pagination` | `previous`、`next`        |
| `tree`       | `expand`、`collapse`      |

只切语言标识时自动使用内置语言包：

```ts
uiloConfig.set({ localeName: 'en-US' });
```

应用自身文案请使用 `@uilo/kit-i18n`，组件内置文案只走这里的语言包。

## 默认值

| 字段                | 默认     |
| ------------------- | -------- |
| `locale`            | `zhCN`   |
| `localeName`        | `zh-CN`  |
| `size`              | `md`     |
| `classPrefix`       | `u`      |
| `theme`             | `light`  |
| `brand`             | `null`   |
| `style`             | `scoped` |
| `componentsDefault` | `{}`     |
