<template>
  <Hero v-if="isConnecting && !showTransitionOverlay" custom="h-64 relative">
    <SpinnerOverlay />
  </Hero>

  <Hero v-else-if="reconnectFailed" custom="h-64">
    <div role="alert">
      <p>{{ dfuError }}</p>
      <router-link :to="{ name: 'home' }">Choose a device</router-link>
    </div>
  </Hero>

  <div v-else-if="hasVisibleSession" class="relative">
    <div :inert="showTransitionOverlay || null">
      <DeviceNav
        v-if="(isConnected || showTransitionOverlay) && !isBootloaderMode"
      />
      <DeviceBlessingStatus v-if="isConnected && !isBootloaderMode" />
      <DeviceBlessingModal v-if="isConnected && !isBootloaderMode" />
      <router-view :key="formKey" />
    </div>

    <SpinnerOverlay
      v-if="showTransitionOverlay"
      class="device-transition"
      fixed
      role="status"
      :message="transitionMessage"
    />

    <ProgressBar
      v-if="
        isSystemOperationRunning && Number.isInteger(systemOperationPercentage)
      "
      :percentage="systemOperationPercentage"
    />
    <SpinnerOverlay
      v-else-if="isSystemOperationRunning"
      fixed
      :message="systemOperationMessage || 'Processing device operation'"
    />
  </div>

  <Hero
    v-else
    custom="h-64"
    :title="isReloadingFallback ? 'Reloading' : 'No WebMidi device found.'"
  >
    <p v-if="isReloadingFallback">Re-establishing device connection</p>
  </Hero>

  <RequestLog />
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from "vue";
import router from "../../router";
import { logger } from "../../util";
import { deviceStoreMapped } from "../../store";
import { DfuState, webUsbDfuVirtualOutputId } from "./device-store";

import RequestLog from "../request-log/RequestLog.vue";
import DeviceNav from "./DeviceNav.vue";
import DeviceBlessingStatus from "./DeviceBlessingStatus.vue";
import DeviceBlessingModal from "./DeviceBlessingModal.vue";

export default defineComponent({
  name: "Device",
  components: {
    RequestLog,
    DeviceNav,
    DeviceBlessingStatus,
    DeviceBlessingModal,
  },
  setup() {
    const {
      connectDevice,
      startDfuDiscovery,
      isConnected,
      hasVisibleSession,
      isConnecting,
      isSystemOperationRunning,
      systemOperationMessage,
      systemOperationPercentage,
      isBootloaderMode,
      isFirmwareUpdateSupported,
      dfuState,
      dfuError,
    } = deviceStoreMapped;

    const reconnectFailed = computed(
      () =>
        router.currentRoute.value.name !== "device-firmware-update" &&
        dfuState.value === DfuState.Error &&
        !isConnected.value,
    );

    const showTransitionOverlay = computed(
      () =>
        router.currentRoute.value.name !== "device-firmware-update" &&
        [
          DfuState.RebootingToApplication,
          DfuState.RebootingToBootloader,
          DfuState.WaitingForApplication,
        ].includes(dfuState.value),
    );

    const isReloadingFallback = computed(
      () => router.currentRoute.value.name !== "home",
    );

    // Forms read their settings on mount. Keep the old form through retries,
    // then read the board's new settings once after a successful reboot.
    const formKey = ref(0);
    watch(dfuState, (state, previous) => {
      if (
        previous === DfuState.WaitingForApplication &&
        state === DfuState.Idle
      ) {
        formKey.value++;
      }
    });

    const transitionMessage = computed(() => {
      switch (dfuState.value) {
        case DfuState.RebootingToBootloader:
          return "Rebooting device into DFU mode";
        case DfuState.WaitingForApplication:
          return "Waiting for the device to reconnect";
        default:
          return "Rebooting device";
      }
    });

    onMounted(async () => {
      try {
        const outputId = router.currentRoute.value.params.outputId as string;

        if (outputId === webUsbDfuVirtualOutputId) {
          if (dfuState.value === DfuState.Idle) {
            await startDfuDiscovery();
          }

          return;
        }

        await connectDevice(outputId);
        if (
          router.currentRoute.value.name === "device-firmware-update" &&
          !isBootloaderMode.value &&
          !isFirmwareUpdateSupported.value
        ) {
          return router.replace({
            name: "device-global",
            params: { outputId },
          });
        }

        if (
          isBootloaderMode.value &&
          router.currentRoute.value.name !== "device-firmware-update"
        ) {
          return router.push({
            name: "device-firmware-update",
            params: { outputId },
          });
        }
      } catch (err) {
        logger.error(err);
      }
    });

    return {
      isConnected,
      hasVisibleSession,
      isConnecting,
      isBootloaderMode,
      isReloadingFallback,
      reconnectFailed,
      dfuError,
      formKey,
      showTransitionOverlay,
      transitionMessage,
      isSystemOperationRunning,
      systemOperationMessage,
      systemOperationPercentage,
    };
  },
});
</script>

<style scoped>
.device-transition {
  /* Cover the sticky device navigation and app header. */
  z-index: 41;
}
</style>
