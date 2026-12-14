<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# 全局配置 @uilo/kit-config

[English](https://github.com/UiloOrg/kit-config/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

Uilo 前端全局配置：应用级配置实例、Provider 子作用域、组件默认值与内置文案语言包。

- 分类：通用
- 起始版本：0.1.4
- 仓库：[UiloOrg/kit-config](https://github.com/UiloOrg/kit-config)
- 文档：[uiloorg.github.io/kit/zh-CN/components/kit-config](https://uiloorg.github.io/kit/zh-CN/components/kit-config)

## 安装

```bash
pnpm add @uilo/kit-config
```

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

## API

### 函数

#### `createUiloConfig`

```ts
createUiloConfig(initial?: UiloConfigPatch, options?: UiloConfigOptions): UiloConfigApi
```

创建独立配置作用域；不传 `parent` 时为应用级实例。

| 参数       | 类型                | 默认值 | 说明 |
| ---------- | ------------------- | ------ | ---- |
| `initial?` | `UiloConfigPatch`   | `{}`   | —    |
| `options?` | `UiloConfigOptions` | `{}`   | —    |

**返回值**：`UiloConfigApi`

#### `useUiloConfig`

```ts
useUiloConfig(): UiloConfigApi
```

读取最近的配置作用域；无 Provider 时返回默认实例。

**返回值**：`UiloConfigApi`

#### `mergeComponentDefault`

```ts
mergeComponentDefault(base: UiloComponentDefault | undefined, overrides: UiloComponentDefault | undefined): UiloComponentDefault
```

合并单个组件的默认配置：props/events/slots 逐项覆盖，其余字段整体覆盖。

| 参数        | 类型                                | 默认值 | 说明 |
| ----------- | ----------------------------------- | ------ | ---- |
| `base`      | `UiloComponentDefault \| undefined` | —      | —    |
| `overrides` | `UiloComponentDefault \| undefined` | —      | —    |

**返回值**：`UiloComponentDefault`

#### `mergeComponentDefaults`

```ts
mergeComponentDefaults(base?: UiloComponentDefaults, overrides?: UiloComponentDefaults): UiloComponentDefaults
```

逐个组件合并默认配置，供嵌套 Provider 继承并覆盖。

| 参数         | 类型                    | 默认值 | 说明 |
| ------------ | ----------------------- | ------ | ---- |
| `base?`      | `UiloComponentDefaults` | `{}`   | —    |
| `overrides?` | `UiloComponentDefaults` | `{}`   | —    |

**返回值**：`UiloComponentDefaults`

#### `mergeConfig`

```ts
mergeConfig(base: UiloConfig, overrides?: UiloConfigPatch): UiloConfig
```

逐层覆盖配置；`localeName` 切换且未显式传 `locale` 时使用内置语言包。

| 参数         | 类型              | 默认值 | 说明 |
| ------------ | ----------------- | ------ | ---- |
| `base`       | `UiloConfig`      | —      | —    |
| `overrides?` | `UiloConfigPatch` | `{}`   | —    |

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

#### `useUiloLocale`

```ts
useUiloLocale();
```

读取组件内置文案语言包与语言标识。

**返回值**：`void`

#### `useComponentSize`

```ts
useComponentSize<T extends string>(props: { size?: string | undefined }, allowed: readonly T[], componentName?: string): ComputedRef<T>
```

组件尺寸默认值：实例 props > 组件默认配置 > 全局 size，并收敛到组件支持的集合。

| 参数             | 类型                             | 默认值 | 说明 |
| ---------------- | -------------------------------- | ------ | ---- |
| `props`          | `{ size?: string \| undefined }` | —      | —    |
| `allowed`        | `readonly T[]`                   | —      | —    |
| `componentName?` | `string`                         | —      | —    |

**返回值**：`ComputedRef<T>`

#### `useComponentDefaults`

```ts
useComponentDefaults<K extends string>(name: K): ComputedRef<ComponentDefaultByName<K> | undefined>
```

读取组件级默认配置；未配置时返回 undefined。

| 参数   | 类型 | 默认值 | 说明 |
| ------ | ---- | ------ | ---- |
| `name` | `K`  | —      | —    |

**返回值**：`ComputedRef<ComponentDefaultByName<K> | undefined>`

#### `useMobileMode`

```ts
useMobileMode(mode?: () => MobileMode | undefined): ComputedRef<MobileMode>
```

解析选择类组件的移动面板模式：显式值 > `componentsDefault.UPicker` > auto。

| 参数    | 类型                            | 默认值 | 说明 |
| ------- | ------------------------------- | ------ | ---- |
| `mode?` | `() => MobileMode \| undefined` | —      | —    |

**返回值**：`ComputedRef<MobileMode>`

#### `useComponentProps`

```ts
useComponentProps<P extends object>(name: string, props: P): P
```

合并组件级 props 默认值。
父级显式传入的属性始终优先；其次 `componentsDefault.<组件>.props`；最后是组件内置默认值。

| 参数    | 类型     | 默认值 | 说明 |
| ------- | -------- | ------ | ---- |
| `name`  | `string` | —      | —    |
| `props` | `P`      | —      | —    |

**返回值**：`P`

#### `useComponentEvents`

```ts
useComponentEvents<K extends string>(name: K)
```

读取组件级默认事件处理器；组件在 emit 时一并调用。

| 参数   | 类型 | 默认值 | 说明 |
| ------ | ---- | ------ | ---- |
| `name` | `K`  | —      | —    |

**返回值**：`void`

#### `useComponentSlots`

```ts
useComponentSlots<K extends string>(name: K)
```

读取组件级默认插槽内容；组件在渲染时优先使用父级同名插槽。

| 参数   | 类型 | 默认值 | 说明 |
| ------ | ---- | ------ | ---- |
| `name` | `K`  | —      | —    |

**返回值**：`void`

#### `readInputMode`

```ts
readInputMode(): InputMode
```

读取当前输入能力；纯函数便于测试与 SSR 回退。
文档站通过 `html[data-uilo-touch]` 模拟触屏，`data-uilo-mobile="off"` 关闭移动增强。

**返回值**：`InputMode`

#### `useInputMode`

```ts
useInputMode(): Readonly<Ref<InputMode>>
```

响应式读取输入能力。
只用于交互结构选择；像素级布局仍由 CSS 容器查询与断点承担。

**返回值**：`Readonly<Ref<InputMode>>`

### 变量

| 变量                | 类型                                 | 值  | 说明                                        |
| ------------------- | ------------------------------------ | --- | ------------------------------------------- |
| `BUTTON_GROUP_KEY`  | `InjectionKey<ButtonGroupContext>`   | —   | —                                           |
| `UILO_CONFIG_KEY`   | `InjectionKey<UiloConfigApi>`        | —   | —                                           |
| `uiloConfig`        | `UiloConfigApi`                      | —   | 默认应用级实例；未 `app.use` 时作为兜底。   |
| `zhCN`              | `UiloLocaleMessages`                 | —   | 中文是组件内置文案的唯一源。                |
| `enUS`              | `UiloLocaleMessages`                 | —   | 英文语言包，键与中文一一对应。              |
| `locales`           | `Record<string, UiloLocaleMessages>` | —   | 内置语言包，键为语言标识。                  |
| `defaultUiloConfig` | `UiloConfig`                         | —   | —                                           |
| `FORM_CONTEXT_KEY`  | `InjectionKey<FormContext>`          | —   | 表单布局上下文 key，跨包共享同一个 Symbol。 |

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

#### `UiloConfigOptions`

| 字段               | 类型            | 默认值 | 说明                                                |
| ------------------ | --------------- | ------ | --------------------------------------------------- |
| `root?`            | `HTMLElement`   | `—`    | 副作用写入根元素，默认 `<html>`；SSR 下只维护状态。 |
| `persistThemeKey?` | `string`        | `—`    | 应用级实例：theme 写入 localStorage 的 key。        |
| `parent?`          | `UiloConfigApi` | `—`    | 父作用域；`UiloConfigProvider` 使用。               |

#### `UiloConfigApi`

| 字段        | 类型                   | 默认值 | 说明                                                 |
| ----------- | ---------------------- | ------ | ---------------------------------------------------- |
| `value`     | `Readonly<UiloConfig>` | `—`    | 当前有效配置；组件继续使用 `config.value.xxx` 读取。 |
| `get`       | `Readonly<UiloConfig>` | `—`    | 当前有效配置快照。                                   |
| `set`       | `void`                 | `—`    | 修改当前作用域的显式覆盖。                           |
| `reset`     | `void`                 | `—`    | 清空当前作用域覆盖。                                 |
| `dispose`   | `void`                 | `—`    | 注销作用域并恢复父级/宿主状态。                      |
| `subscribe` | `() => void`           | `—`    | 订阅有效配置变化；返回取消函数。                     |
| `install`   | `void`                 | `—`    | 作为 Vue 插件安装：`app.use(config)`。               |

#### `UiloSize`

```ts
'sm' | 'md' | 'lg';
```

#### `MobileMode`

选择类组件的移动面板模式。

```ts
'auto' | 'popover' | 'sheet';
```

#### `UPickerProps`

选择类组件共享的移动模式配置。

| 字段          | 类型         | 默认值   | 说明                                           |
| ------------- | ------------ | -------- | ---------------------------------------------- |
| `mobileMode?` | `MobileMode` | `'auto'` | 统一移动面板模式；组件显式 `mobileMode` 优先。 |

#### `UiloComponentEventHandlers`

组件事件的处理器映射：元组参数展开为函数签名。

```ts
{
  [K in keyof TEvents]?: TEvents[K] extends readonly unknown[]
    ? (...args: TEvents[K]) => void
    : (...args: unknown[]) => void;
}
```

#### `UiloComponentDefault`

单个组件的全局默认配置。
各组件包通过 `declare module` 增强 `UiloComponentDefaults` 获得类型提示。

| 字段      | 类型                                 | 默认值 | 说明                                         |
| --------- | ------------------------------------ | ------ | -------------------------------------------- |
| `props?`  | `Partial<TProps>`                    | `—`    | 组件实例未显式传入时使用的 props 默认值。    |
| `events?` | `UiloComponentEventHandlers<TEmits>` | `—`    | 组件实例未监听时仍执行的默认事件处理器。     |
| `slots?`  | `Partial<TSlots>`                    | `—`    | 组件实例未提供同名插槽时使用的默认插槽内容。 |

#### `UiloComponentDefaults`

组件名到默认配置的映射。
组件包通过模块增强追加具体键；索引签名允许未增强的组件名先通过类型检查。

| 字段       | 类型                                 | 默认值 | 说明                                                 |
| ---------- | ------------------------------------ | ------ | ---------------------------------------------------- |
| `UPicker?` | `UiloComponentDefault<UPickerProps>` | `—`    | 选择类组件共享的移动面板配置命名空间（非 UI 组件）。 |

#### `UiloTheme`

主题模式；与 `@uilo/kit-tokens` 的 `ThemePreference` 同源，不重复定义取值。

```ts
ThemePreference;
```

#### `UiloLocaleMessages`

组件内置文案；与

| 字段          | 类型                                                                                                                                                                                                                                                                                                                      | 默认值 | 说明 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- |
| `common`      | `{     close: string;     confirm: string;     cancel: string;     clear: string;     back: string;     empty: string;     loading: string;     remove: string;     create: string;     increase: string;     decrease: string;     moreItems: string;     select: string;     search: string;     collapse: string;   }` | `—`    | —    |
| `pagination`  | `{     previous: string;     next: string;     jumpTo: string;     page: string;     total: string;     itemsPerPage: string;   }`                                                                                                                                                                                        | `—`    | —    |
| `tree`        | `{     expand: string;     collapse: string;   }`                                                                                                                                                                                                                                                                         | `—`    | —    |
| `tabs`        | `{     showAll: string;     showLess: string;   }`                                                                                                                                                                                                                                                                        | `—`    | —    |
| `upload`      | `{     click: string;     hint: string;     remove: string;   }`                                                                                                                                                                                                                                                          | `—`    | —    |
| `image`       | `{     preview: string;   }`                                                                                                                                                                                                                                                                                              | `—`    | —    |
| `table`       | `{     selectAll: string;     selectRow: string;     sort: string;   }`                                                                                                                                                                                                                                                   | `—`    | —    |
| `imageViewer` | `{     close: string;     prev: string;     next: string;     zoomIn: string;     zoomOut: string;     rotate: string;     reset: string;   }`                                                                                                                                                                            | `—`    | —    |

#### `UiloConfig`

全局前端配置：组件默认值与语言包。

| 字段                | 类型                            | 默认值 | 说明                                                                                                                    |
| ------------------- | ------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------- |
| `locale`            | `UiloLocaleMessages`            | `—`    | 组件内置文案语言包，默认 `zhCN`。                                                                                       |
| `localeName`        | `string`                        | `—`    | 语言标识，用于 `<html lang>` 等场景，默认 `zh-CN`。                                                                     |
| `size`              | `UiloSize`                      | `—`    | 组件默认密度，默认 `md`。                                                                                               |
| `classPrefix`       | `string`                        | `—`    | CSS 类名前缀，默认 `u`。                                                                                                |
| `theme`             | `UiloTheme`                     | `—`    | 主题模式；`system` 跟随系统。                                                                                           |
| `brand?`            | `string \| null`                | `—`    | 品牌主题标识；写入 `data-brand`，`null` 表示默认品牌。                                                                  |
| `style`             | `UiloStyleMode`                 | `—`    | 初始化样式作用域；默认 `scoped`，只影响 Uilo 组件。                                                                     |
| `overlayContainer?` | `string \| HTMLElement \| null` | `—`    | 全局浮层挂载点；元素、选择器或 null（自动管理 overlay 根节点）。                                                        |
| `tokens?`           | `TokenOverrides`                | `—`    | 统一 token 覆盖：键可写完整变量名或省略 --uilo- 前缀。                                                                  |
| `componentsDefault` | `UiloComponentDefaults`         | `—`    | 按组件名声明的全局默认配置，如 `componentsDefault.UButton.props.variant`。 允许为空；未声明的组件回退到组件内置默认值。 |

#### `UiloConfigPatch`

配置补丁：tokens 允许 null 表示移除父级覆盖。

```ts
Omit<Partial<UiloConfig>, 'tokens'> & {
  tokens?: SetTokenOverrides;
}
```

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

#### `InputMode`

当前输入能力。

| 字段            | 类型      | 默认值 | 说明                                      |
| --------------- | --------- | ------ | ----------------------------------------- |
| `coarsePointer` | `boolean` | `—`    | 主指针是否为粗指针（触屏）。              |
| `noHover`       | `boolean` | `—`    | 主指针是否不支持 hover。                  |
| `compactTouch`  | `boolean` | `—`    | 是否使用紧凑触屏交互（粗指针 + 窄视口）。 |
