<template>
  <p v-if="length === 0">This device has no LED strips.</p>
  <router-link v-else-if="invalidPixel" :to="{ name: 'device-strips-list' }">
    Pixel outside the current chain. View LED strips.
  </router-link>
  <router-view
    v-else-if="length && (!needsCapacity || stripMaxLength)"
    :key="$route.fullPath"
  />
  <button v-else-if="failed" class="btn" @click="loadCapacity">
    Retry reading strip capacity
  </button>
  <SpinnerOverlay v-else />
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { Block } from "../../interface";
import { deviceStoreMapped } from "../../../store";

export default defineComponent({
  name: "StripRoutes",
  setup() {
    const route = useRoute();
    const {
      numberOfComponents,
      stripMaxLength,
      loadStripMaxLength,
    } = deviceStoreMapped;
    const length = computed(() => numberOfComponents.value[Block.Strips]);
    const needsCapacity = computed(() => route.name === "device-strips-list");
    const invalidPixel = computed(() => {
      if (!length.value || route.params.index === undefined) return false;
      const index = Number(route.params.index);
      return !Number.isInteger(index) || index < 0 || index >= length.value;
    });

    const failed = ref(false);
    const loadCapacity = async () => {
      failed.value = false;
      try {
        await loadStripMaxLength();
      } catch {
        failed.value = true;
      }
    };
    watch(
      () => !!length.value && needsCapacity.value && !stripMaxLength.value,
      (missing) => {
        if (missing) loadCapacity();
      },
      { immediate: true },
    );

    return {
      length,
      invalidPixel,
      needsCapacity,
      stripMaxLength,
      failed,
      loadCapacity,
    };
  },
});
</script>
