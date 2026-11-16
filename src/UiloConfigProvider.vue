<script setup lang="ts">
import { setDefaultOverlayContainer } from '@uilo/kit-overlay';
import { computed, inject, onBeforeUnmount, provide, watch } from 'vue';

import { UILO_CONFIG_KEY, defaultUiloConfig, mergeConfig, type UiloConfig } from './config';

const props = withDefaults(defineProps<{ config?: Partial<UiloConfig> }>(), {
  config: () => ({}),
});

const parent = inject(UILO_CONFIG_KEY, null);
const resolved = computed(() => mergeConfig(parent?.value ?? defaultUiloConfig, props.config));

provide(UILO_CONFIG_KEY, resolved);

watch(
  () => resolved.value.overlayContainer,
  (target) => setDefaultOverlayContainer(target ?? null),
  { immediate: true },
);
onBeforeUnmount(() => setDefaultOverlayContainer(null));
</script>

<template>
  <slot />
</template>
