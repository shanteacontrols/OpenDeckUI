<template>
  <div v-if="isConnected" class="device-nav">
    <DeviceNavItem
      v-for="blockDef in visibleBlocks"
      :key="`block-${blockDef.block}`"
      class="item clearfix"
      :block="blockDef.block"
      :params="{ outputId }"
    />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent } from "vue";
import { deviceStoreMapped } from "../../store";
import { Block, DeviceBlocks } from "../../definitions";

import DeviceNavItem from "./DeviceNavItem.vue";

export default defineComponent({
  name: "DeviceNav",
  components: {
    DeviceNavItem,
  },
  setup() {
    const { outputId, isConnected, numberOfComponents } = deviceStoreMapped;

    return {
      visibleBlocks: computed(() =>
        DeviceBlocks.filter(
          ({ block }) =>
            block !== Block.Strips || numberOfComponents.value[block] > 0,
        ),
      ),
      isConnected,
      outputId,
    };
  },
});
</script>
