<template>
  <Hero custom="px-4">
    <main class="device-select">
      <h1 class="text-3xl font-bold mb-6">Choose a device</h1>
      <div
        class="connection-method"
        role="group"
        aria-label="Connection method"
      >
        <button
          type="button"
          :aria-pressed="mode === 'usb'"
          :disabled="networkConnecting"
          @click="mode = 'usb'"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 18V3m-3 3 3-3 3 3M12 16l-6-4V9m6 4 6-4V7" />
            <circle cx="12" cy="20" r="2" />
            <circle cx="6" cy="8" r="1" />
            <path d="M17 5h2v2h-2z" />
          </svg>
          USB MIDI
        </button>
        <button
          type="button"
          :aria-pressed="mode !== 'usb'"
          :disabled="networkConnecting"
          @click="mode = 'network'"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="9" y="3" width="6" height="5" rx="1" />
            <rect x="2" y="16" width="6" height="5" rx="1" />
            <rect x="16" y="16" width="6" height="5" rx="1" />
            <path d="M12 8v4m-7 4v-4h14v4" />
          </svg>
          Network
        </button>
      </div>

      <template v-if="mode === 'usb'">
        <router-link
          v-for="output in outputs"
          :key="output.id"
          :to="{ name: 'device', params: { outputId: output.id } }"
          class="device-option"
        >
          <strong>{{ midiName(output.name) }}</strong>
          <Chevron type="right" aria-hidden="true" />
        </router-link>
        <p v-if="!outputs.length" class="device-status" role="status">
          {{ usbStatus }}
        </p>
      </template>

      <NetworkPicker
        :active="mode === 'network' && !networkConnecting"
        @select="connectNetwork"
      />
      <template v-if="mode !== 'usb'">
        <p v-if="networkConnecting" class="device-status" role="status">
          Connecting…
        </p>
        <template v-else>
          <form
            v-if="mode === 'manual'"
            @submit.prevent="connectNetwork(networkAddress)"
          >
            <label class="block text-left text-sm">
              IP address or hostname
              <textarea
                v-model="networkAddress"
                rows="2"
                inputmode="url"
                class="form-input block w-full mt-2 text-base"
                placeholder="opendeck.local"
                autocapitalize="off"
                :spellcheck="false"
                required
                @keydown.enter.prevent="connectNetwork(networkAddress)"
              />
            </label>
            <button
              type="submit"
              class="btn w-full mt-4"
              :disabled="!networkAddress.trim()"
            >
              Connect
            </button>
          </form>
          <p v-if="connectionFailed" role="alert" class="mt-4 text-sm">
            Couldn’t connect. Check the board’s address and try again.
          </p>
          <button
            type="button"
            class="mt-4 py-2 text-accent text-base"
            @click="mode = mode === 'manual' ? 'network' : 'manual'"
          >
            {{ mode === "manual" ? "Back to discovery" : "Connect by address" }}
          </button>
        </template>
      </template>

      <div
        class="flex flex-wrap justify-center gap-4 mt-5 border-t border-gray-700 pt-5 text-sm"
      >
        <router-link
          v-if="mode === 'usb' && !outputs.length"
          :to="{
            name: 'device-firmware-update',
            params: { outputId: webUsbDfuVirtualOutputId },
          }"
        >
          Update firmware via USB DFU
        </router-link>
        <router-link :to="{ name: 'device-flashing' }">
          Flash a new board
        </router-link>
      </div>
    </main>
  </Hero>
</template>

<script lang="ts">
import {
  computed,
  defineComponent,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from "vue";
import router from "../../router";
import NetworkPicker from "./NetworkPicker.vue";
import { MidiConnectionState } from "../midi/midi-store";
import { midiStoreMapped, deviceStoreMapped } from "../../store";
import {
  connectOpenDeckNetworkEndpoint,
  OpenDeckNetworkEndpoint,
  takeNetworkDfuTransport,
  webUsbDfuVirtualOutputId,
} from "./device-store";

const webConfigAddressStorageKey = "opendeck-webconfig-address";

export default defineComponent({
  name: "DeviceSelect",
  components: { NetworkPicker },
  setup() {
    const mode = ref<"usb" | "network" | "manual">("usb");

    const usbStatus = computed(() => {
      if (!midiStoreMapped.isWebMidiSupported.value) {
        return "This browser doesn’t support USB MIDI. Choose Network to connect.";
      }
      if (
        midiStoreMapped.connectionState.value ===
        MidiConnectionState.Unavailable
      ) {
        return "USB MIDI is unavailable. Check your browser permissions and reload, or choose Network.";
      }
      if (midiStoreMapped.isConnecting.value) {
        return "Waiting for MIDI access…";
      }
      return "No USB MIDI devices found. Connect a board or choose Network.";
    });

    // Some MIDI drivers wrap the USB product name in a group label.
    const midiName = (name: string) =>
      name.replace(/^Group \d+ \((.+)\)$/i, "$1").replace(/^OpenDeck \| /, "");

    const networkAddress = ref(
      (typeof localStorage !== "undefined" &&
        localStorage.getItem(webConfigAddressStorageKey)) ||
        "",
    );
    const networkConnecting = ref(false);
    const connectionFailed = ref(false);

    watch(mode, () => {
      connectionFailed.value = false;
    });

    onMounted(async () => {
      midiStoreMapped.startMidiConnectionWatcher();

      // Note: this should be in Device.vue onUnmounted, but it is unreliable for some reason
      await deviceStoreMapped.closeConnection();
    });

    onUnmounted(() => {
      networkConnecting.value = false;
      midiStoreMapped.stopMidiConnectionWatcher();
    });

    const connectNetwork = async (value: string) => {
      const address = value.trim();
      if (!address || networkConnecting.value) {
        return;
      }

      networkConnecting.value = true;
      connectionFailed.value = false;
      try {
        const connection = await connectOpenDeckNetworkEndpoint(address);
        // The user may have opened the flashing page during the probe.
        if (!networkConnecting.value) {
          if (connection?.endpoint === OpenDeckNetworkEndpoint.Dfu) {
            takeNetworkDfuTransport(connection.outputId)?.close();
          }
          return;
        }
        if (!connection) {
          connectionFailed.value = true;
          return;
        }

        networkAddress.value = address;
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(webConfigAddressStorageKey, address);
        }

        await router.push({
          name:
            connection.endpoint === OpenDeckNetworkEndpoint.Dfu
              ? "device-firmware-update"
              : "device",
          params: { outputId: connection.outputId },
        });
      } catch {
        connectionFailed.value = true;
      } finally {
        networkConnecting.value = false;
      }
    };

    return {
      mode,
      outputs: midiStoreMapped.outputs,
      midiName,
      usbStatus,
      networkAddress,
      networkConnecting,
      connectionFailed,
      connectNetwork,
      webUsbDfuVirtualOutputId,
    };
  },
});
</script>

<style>
.device-select {
  @apply w-full max-w-lg text-center;
  padding: clamp(2rem, 8vh, 6rem) 0;
  min-height: 28rem;
}

.device-select .connection-method {
  @apply flex p-1 rounded-lg bg-gray-900 mb-5;
}

.device-select .connection-method button {
  @apply flex items-center justify-center flex-1 py-3 rounded-md text-base font-bold text-gray-400;
}

.device-select .connection-method svg {
  @apply w-5 h-5 mr-2;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.device-select .connection-method button[aria-pressed="true"] {
  @apply bg-gray-800 text-accent;
}

.device-select .device-option {
  @apply flex items-center justify-between w-full rounded-lg border border-gray-700 text-foreground text-left text-base py-5 px-5 mb-3;
  background: #292929;
  overflow-wrap: anywhere;
}

.device-select .device-option svg {
  @apply w-5 h-5 flex-none fill-current ml-3 text-gray-400;
}

.device-select .device-option:hover,
.device-select .device-option:focus {
  @apply border-accent bg-gray-800;
}

.device-select .device-option:hover svg,
.device-select .device-option:focus svg {
  @apply text-accent;
}

.device-select textarea {
  field-sizing: content;
  resize: none;
  overflow-wrap: anywhere;
}

.device-select .device-status {
  @apply py-6 text-base text-gray-400;
}
</style>
