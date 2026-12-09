<script setup lang="ts">
import { inject, onBeforeUnmount, provide, watch } from 'vue';

import {
  UILO_CONFIG_KEY,
  createProviderConfig,
  replaceProviderConfig,
  uiloConfig,
} from './config-api';

import type { UiloConfigPatch } from './config';

const props = withDefaults(defineProps<{ config?: UiloConfigPatch }>(), {
  config: () => ({}),
});

const parent = inject(UILO_CONFIG_KEY, uiloConfig);
const scope = createProviderConfig(parent, props.config);
provide(UILO_CONFIG_KEY, scope);

watch(
  () => props.config,
  (next) => replaceProviderConfig(scope, next),
  { deep: true },
);
onBeforeUnmount(() => scope.dispose());
</script>

<template>
  <slot />
</template>
