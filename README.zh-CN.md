# @uilo/kit-config

[English](https://github.com/UiloOrg/kit-config/blob/main/README.md) | 简体中文

Uilo 前端全局配置：组件默认值与内置文案语言包。

- 文档：[uilo.dev/zh-CN/components/kit-config](https://uilo.dev/zh-CN/components/kit-config)

## 使用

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

- `useUiloConfig()`：读取合并后的全局配置；未包裹 Provider 时返回默认值。
- `useUiloLocale()`：读取组件语言包与语言标识，按对象访问文案：`locale.common.close`。
- 组件默认值取 `config.size`，props 显式传值时优先。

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

| 字段          | 默认    |
| ------------- | ------- |
| `locale`      | `zhCN`  |
| `localeName`  | `zh-CN` |
| `size`        | `md`    |
| `zIndex`      | `2000`  |
| `classPrefix` | `u`     |
| `theme`       | `light` |
