# 全局配置 @uilo/kit-config

[English](https://github.com/UiloOrg/kit-config/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

Uilo 前端全局配置：组件默认值与内置文案语言包。

- 分类：基础能力
- 起始版本：0.1.1
- 仓库：[UiloOrg/kit-config](https://github.com/UiloOrg/kit-config)
- 文档：[uilo.dev/zh-CN/components/kit-config](https://uilo.dev/zh-CN/components/kit-config)

## 安装

```bash
pnpm add @uilo/kit-config
```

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

## API

### 函数

#### `mergeConfig`

```ts
mergeConfig(base: UiloConfig, overrides?: Partial<UiloConfig>): UiloConfig
```

逐层覆盖配置；`localeName` 切换且未显式传 `locale` 时使用内置语言包。

| 参数         | 类型                  | 默认值 | 说明 |
| ------------ | --------------------- | ------ | ---- |
| `base`       | `UiloConfig`          | —      | —    |
| `overrides?` | `Partial<UiloConfig>` | `{}`   | —    |

**返回值**：`UiloConfig`

#### `resolveSize`

```ts
resolveSize<T extends string>(size: string, allowed: readonly T[]): T
```

把任意尺寸收敛到组件支持的集合，未知时回退 md。

| 参数      | 类型           | 默认值 | 说明 |
| --------- | -------------- | ------ | ---- |
| `size`    | `string`       | —      | —    |
| `allowed` | `readonly T[]` | —      | —    |

**返回值**：`T`

#### `useUiloConfig`

```ts
useUiloConfig(): ComputedRef<UiloConfig>
```

读取最近的全局配置；未包裹 Provider 时返回默认配置。

**返回值**：`ComputedRef<UiloConfig>`

#### `useUiloLocale`

```ts
useUiloLocale();
```

读取组件内置文案语言包与语言标识。

**返回值**：`void`

#### `useComponentSize`

```ts
useComponentSize<T extends string>(props: { size?: string | undefined }, allowed: readonly T[]): ComputedRef<T>
```

组件尺寸默认值：props 优先，其次全局 size，并收敛到组件支持的集合。

| 参数      | 类型                             | 默认值 | 说明 |
| --------- | -------------------------------- | ------ | ---- |
| `props`   | `{ size?: string \| undefined }` | —      | —    |
| `allowed` | `readonly T[]`                   | —      | —    |

**返回值**：`ComputedRef<T>`

### 变量

| 变量                | 类型                                    | 值  | 说明                                        |
| ------------------- | --------------------------------------- | --- | ------------------------------------------- |
| `BUTTON_GROUP_KEY`  | `InjectionKey<ButtonGroupContext>`      | —   | —                                           |
| `zhCN`              | `UiloLocaleMessages`                    | —   | 中文是组件内置文案的唯一源。                |
| `enUS`              | `UiloLocaleMessages`                    | —   | 英文语言包，键与中文一一对应。              |
| `locales`           | `Record<string, UiloLocaleMessages>`    | —   | 内置语言包，键为语言标识。                  |
| `defaultUiloConfig` | `UiloConfig`                            | —   | —                                           |
| `UILO_CONFIG_KEY`   | `InjectionKey<ComputedRef<UiloConfig>>` | —   | —                                           |
| `FORM_CONTEXT_KEY`  | `InjectionKey<FormContext>`             | —   | 表单布局上下文 key，跨包共享同一个 Symbol。 |

### 类型定义

#### `ButtonGroupSize`

按钮组尺寸（与按钮的 `size` 取值一致）。

```ts
'sm' | 'md' | 'lg';
```

#### `ButtonGroupVariant`

按钮组变体（与按钮的 `variant` 取值一致）。

```ts
'primary' | 'secondary' | 'ghost' | 'danger';
```

#### `ButtonGroupContext`

按钮组向下传递的上下文；由 UButtonGroup 提供、UButton 消费。

| 字段      | 类型                                           | 默认值 | 说明 |
| --------- | ---------------------------------------------- | ------ | ---- |
| `size`    | `ComputedRef<ButtonGroupSize>`                 | `—`    | —    |
| `variant` | `ComputedRef<ButtonGroupVariant \| undefined>` | `—`    | —    |

#### `UiloSize`

```ts
'sm' | 'md' | 'lg';
```

#### `UiloTheme`

```ts
'light' | 'dark' | 'system';
```

#### `UiloLocaleMessages`

组件内置文案；与

| 字段          | 类型                                                                                                                                                                                          | 默认值 | 说明 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- |
| `common`      | `{     close: string;     confirm: string;     cancel: string;     clear: string;     empty: string;     loading: string;     remove: string;     create: string;     moreItems: string;   }` | `—`    | —    |
| `pagination`  | `{     previous: string;     next: string;     jumpTo: string;     page: string;     total: string;     itemsPerPage: string;   }`                                                            | `—`    | —    |
| `tree`        | `{     expand: string;     collapse: string;   }`                                                                                                                                             | `—`    | —    |
| `tabs`        | `{     showAll: string;     showLess: string;   }`                                                                                                                                            | `—`    | —    |
| `upload`      | `{     click: string;     hint: string;     remove: string;   }`                                                                                                                              | `—`    | —    |
| `image`       | `{     preview: string;   }`                                                                                                                                                                  | `—`    | —    |
| `table`       | `{     selectAll: string;     selectRow: string;   }`                                                                                                                                         | `—`    | —    |
| `imageViewer` | `{     close: string;     prev: string;     next: string;     zoomIn: string;     zoomOut: string;     rotate: string;     reset: string;   }`                                                | `—`    | —    |

#### `UiloConfig`

全局前端配置：组件默认值与语言包。

| 字段                | 类型                            | 默认值 | 说明                                                             |
| ------------------- | ------------------------------- | ------ | ---------------------------------------------------------------- |
| `locale`            | `UiloLocaleMessages`            | `—`    | 组件内置文案语言包，默认 `zhCN`。                                |
| `localeName`        | `string`                        | `—`    | 语言标识，用于 `<html lang>` 等场景，默认 `zh-CN`。              |
| `size`              | `UiloSize`                      | `—`    | 组件默认密度，默认 `md`。                                        |
| `zIndex`            | `number`                        | `—`    | 全局层级基线，浮层按此递增。                                     |
| `classPrefix`       | `string`                        | `—`    | CSS 类名前缀，默认 `u`。                                         |
| `theme`             | `UiloTheme`                     | `—`    | 主题模式；`system` 跟随系统。                                    |
| `overlayContainer?` | `string \| HTMLElement \| null` | `—`    | 全局浮层挂载点；元素、选择器或 null（自动管理 overlay 根节点）。 |
| `tokens?`           | `TokenOverrides`                | `—`    | 统一 token 覆盖：键可写完整变量名或省略 --uilo- 前缀。           |

#### `FormLabelPosition`

表单标签位置：上下、左右、行内。

```ts
'top' | 'left' | 'inline';
```

#### `FormLabelAlign`

表单标签对齐方式。

```ts
'left' | 'right';
```

#### `FormContext`

表单容器向字段提供的布局上下文。

| 字段            | 类型                | 默认值 | 说明                                |
| --------------- | ------------------- | ------ | ----------------------------------- |
| `labelPosition` | `FormLabelPosition` | `—`    | 标签位置。                          |
| `labelWidth?`   | `string \| number`  | `—`    | 左右布局时的标签宽度（数字按 px）。 |
| `labelAlign`    | `FormLabelAlign`    | `—`    | 标签对齐。                          |
