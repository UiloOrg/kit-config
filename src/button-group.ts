import type { ComputedRef, InjectionKey } from 'vue';

/** 按钮组尺寸（与按钮的 `size` 取值一致）。 */
export type ButtonGroupSize = 'sm' | 'md' | 'lg';

/** 按钮组变体（与按钮的 `variant` 取值一致）。 */
export type ButtonGroupVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** 按钮组向下传递的上下文；由 UButtonGroup 提供、UButton 消费。 */
export interface ButtonGroupContext {
  size: ComputedRef<ButtonGroupSize>;
  variant: ComputedRef<ButtonGroupVariant | undefined>;
}

export const BUTTON_GROUP_KEY: InjectionKey<ButtonGroupContext> = Symbol.for('uilo-button-group');
