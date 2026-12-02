Uilo 前端全局配置：组件默认值与内置文案语言包。

## 使用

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

- `useUiloConfig()`：读取合并后的全局配置；未包裹 Provider 时返回默认值。
- `useUiloLocale()`：读取组件语言包与语言标识，按对象访问文案：`locale.common.close`。
- 组件尺寸默认值：显式 props > `componentsDefault` > `config.size`。

## 组件默认值

按组件名统一声明全局默认值，组件通过 `useComponentProps('<组件名>', withDefaults(...))` 读取：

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
            default: () => '搜索',
          },
        },
      },
    }"
  >
    <App />
  </UiloConfigProvider>
</template>
```

- 每个组件都可写 `props` / `events` / `slots`，三者均可省略；`componentsDefault` 默认为空对象 `{}`，未配置的组件与字段回退到全局 `config` 配置或组件内置默认值。
- 优先级：组件实例显式传入的 props > `componentsDefault.<组件名>.props` > 全局 `config` 配置（如 `size`）。组件内置默认值只在没有全局配置项时兜底；因此 `size: 'sm'` 会对所有组件生效，个别组件或实例再显式传 `md` 即可覆盖。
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

## 内置文案

`zhCN` 是唯一源，`enUS` 与其键一一对应；覆盖时传完整语言包或按需展开：

```ts
import { UiloConfigProvider, zhCN } from '@uilo/kit-config';

const custom = {
  ...zhCN,
  common: { ...zhCN.common, close: '知道了' },
};
```

| 分组         | 文案                      |
| ------------ | ------------------------- |
| `common`     | `close`、`clear`、`empty` |
| `pagination` | `previous`、`next`        |
| `tree`       | `expand`、`collapse`      |

只切语言标识时自动使用内置语言包：

```ts
.use(UiloConfigProvider, { config: { localeName: 'en-US' } })
```

应用自身文案请使用 `@uilo/kit-i18n`，组件内置文案只走这里的语言包。

## 默认值

| 字段                | 默认    |
| ------------------- | ------- |
| `locale`            | `zhCN`  |
| `localeName`        | `zh-CN` |
| `size`              | `md`    |
| `zIndex`            | `2000`  |
| `classPrefix`       | `u`     |
| `theme`             | `light` |
| `componentsDefault` | `{}`    |
