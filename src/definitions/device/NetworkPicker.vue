<template>
  <div v-if="active">
    <p v-if="failed" class="device-status" role="status">
      Couldn’t reach opendeck.local. Check your network or enter a board’s
      address.
    </p>
    <p v-else-if="!devices.length" class="device-status" role="status">
      Searching for devices…
    </p>
    <button
      v-for="device in devices"
      :key="device.hostname"
      type="button"
      class="device-option"
      :title="device.hostname"
      @click="$emit('select', endpoint(device))"
    >
      <span>
        <strong>{{ deviceName(device.hostname) }}</strong>
        <span class="block text-gray-400 text-sm mt-1">{{
          device.port === 80 ? device.address : endpoint(device)
        }}</span>
      </span>
      <Chevron type="right" aria-hidden="true" />
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, onUnmounted, ref, watch } from "vue";
import { getDeviceListUrl } from "./device-store/transports";

interface NetworkDevice {
  hostname: string;
  address: string;
  port: number;
}

const sharedHostname = "opendeck.local";
const peerLifetimeMs = 60000;

// Generated hostnames contain the model followed by a unique board ID.
// Keep custom hostnames intact and show the address below each name.
const deviceName = (hostname: string): string => {
  const match = /^opendeck-(.+)-[0-9a-f]{8}\.local$/i.exec(hostname);
  return match ? match[1].replace(/-/g, " ").toUpperCase() : hostname;
};

const validDevice = (device: NetworkDevice): boolean =>
  device &&
  typeof device.hostname === "string" &&
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.local$/i.test(device.hostname) &&
  typeof device.address === "string" &&
  /^\d{1,3}(\.\d{1,3}){3}$/.test(device.address) &&
  device.address
    .split(".")
    .every(
      (octet) => String(Number(octet)) === octet && Number(octet) <= 255,
    ) &&
  Number.isInteger(device.port) &&
  device.port > 0 &&
  device.port <= 65535;

// Only contact private LAN addresses automatically. A device outside these
// ranges can still be selected explicitly.
const privateAddress = (address: string): boolean =>
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address);

const endpoint = (device: NetworkDevice): string =>
  `${device.address}:${device.port}`;

const loadDevices = async (
  source: string,
  signal: AbortSignal,
  expected?: NetworkDevice,
): Promise<NetworkDevice[]> => {
  const response = await fetch(getDeviceListUrl(source), {
    signal,
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
  });
  if (!response.ok) {
    throw new Error("Device list unavailable");
  }

  const list = await response.json();
  if (!Array.isArray(list) || !list.length || !list.every(validDevice)) {
    throw new Error("Invalid device list");
  }

  // Firmware lists itself first. A remembered IP may have been reassigned.
  const local = list[0];
  if (
    expected &&
    (local.hostname !== expected.hostname ||
      endpoint(local) !== endpoint(expected))
  ) {
    throw new Error("Unexpected device");
  }
  return list;
};

export default defineComponent({
  name: "NetworkPicker",
  props: {
    active: { type: Boolean, required: true },
  },
  emits: ["select"],
  setup(props) {
    const failed = ref(false);
    const devices = ref<NetworkDevice[]>([]);
    let timer: number;
    let pending: AbortController;

    // The browser may keep resolving opendeck.local to a disconnected board.
    // Keep the last list in memory only, and try one peer at a time on failure.
    let peers: NetworkDevice[] = [];
    let expiresAt = 0;
    let fallback: NetworkDevice;

    const refresh = async () => {
      if (!props.active || document.hidden) {
        return;
      }

      if (Date.now() >= expiresAt) {
        peers = [];
        fallback = null;
      }

      const source = fallback ? endpoint(fallback) : sharedHostname;
      let delay = 1000;
      const request = new AbortController();
      pending = request;
      const timeout = window.setTimeout(() => request.abort(), 3000);
      try {
        const list = await loadDevices(source, request.signal, fallback);
        if (pending !== request) {
          return;
        }

        const [local, ...others] = list;
        peers = others.filter(
          (device) =>
            device.address !== local.address && privateAddress(device.address),
        );
        expiresAt = Date.now() + peerLifetimeMs;
        devices.value = list;
        failed.value = false;
      } catch {
        if (pending === request) {
          devices.value = [];
          fallback = Date.now() < expiresAt ? peers.shift() : null;
          failed.value = !fallback;
          // Try the next board immediately after a failure.
          if (fallback) {
            delay = 0;
          }
        }
      } finally {
        window.clearTimeout(timeout);
        // Closing or reopening the picker invalidates the previous request.
        if (pending === request) {
          pending = null;
          timer = window.setTimeout(refresh, delay);
        }
      }
    };

    const pause = () => {
      window.clearTimeout(timer);
      pending?.abort();
      pending = null;
    };

    const visibilityChanged = () => {
      pause();
      refresh();
    };

    const close = () => {
      document.removeEventListener("visibilitychange", visibilityChanged);
      pause();
      devices.value = [];
      // Reopening starts with the shared hostname again. Keep the last
      // working board available in case the browser still has a stale IP.
      if (fallback) {
        peers.unshift(fallback);
        fallback = null;
      }
    };

    watch(
      () => props.active,
      (active) => {
        if (!active) {
          close();
          return;
        }
        failed.value = false;
        document.addEventListener("visibilitychange", visibilityChanged);
        refresh();
      },
      { immediate: true },
    );
    onUnmounted(close);
    return { failed, devices, deviceName, endpoint };
  },
});
</script>
