import {
  MessageStatus,
  Wish,
  Amount,
  Block,
  RequestType,
  IRequestDefinition,
  IBlockDefinition,
  ISectionDefinition,
  SectionType,
} from "./interface";
import { BlockMap } from "./block";
import { IRequestConfig, IDeviceState } from "./device";
import {
  convertValueToDoubleByte,
  convertDataValuesToSingleByte,
} from "../util";
import { CONFIG_UNLOCK_SECTION } from "./blessing/unlock";

export enum Request {
  // Predefined
  CloseConnection = "CloseConnection",
  Handshake = "Handshake",
  GetValueSize = "GetValueSize",
  GetValuesPerMessage = "GetValuesPerMessage",
  // Custom
  GetFirmwareVersion = "GetFirmwareVersion",
  IdentifyBoard = "IdentifyBoard",
  GetSerialNumber = "GetSerialNumber",
  GetFirmwareVersionAndHardwareUid = "GetFirmwareVersionAndHardwareUid",
  GetNumberOfSupportedComponents = "GetNumberOfSupportedComponents",
  GetNumberOfSupportedPresets = "GetNumberOfSupportedPresets",
  GetBootloaderSupport = "GetBootloaderSupport",
  GetStagedUpdateSupport = "GetStagedUpdateSupport",
  Reboot = "Reboot",
  Backup = "Backup",
  BootloaderMode = "BootloaderMode",
  FactoryReset = "FactoryReset",
  ConfigUnlock = "ConfigUnlock",
  GetValue = "GetValue",
  SetValue = "SetValue",
  GetSectionValues = "GetSectionValues",
  // UI Internal
  RestoreBackup = "RestoreBackup",
  FirmwareUpdate = "FirmwareUpdate",
}

export const requestDefinitions: Dictionary<IRequestDefinition> = {
  // Predefined

  [Request.Handshake]: {
    key: Request.Handshake,
    type: RequestType.Predefined,
    specialRequestId: 1,
    isConnectionInfoRequest: true,
  },
  [Request.CloseConnection]: {
    key: Request.CloseConnection,
    type: RequestType.Predefined,
    specialRequestId: 0,
    expectsNoResponse: true,
    isConnectionInfoRequest: true,
  },
  [Request.GetValueSize]: {
    key: Request.GetValueSize,
    type: RequestType.Predefined,
    isConnectionInfoRequest: true,
    specialRequestId: 2,
    parser: (data: number[]): number => {
      // Response is either [1] in single byte protocol or
      // [0, 2] in double byte protocol
      if (data.length > 1) {
        return convertDataValuesToSingleByte(data)[0];
      }

      return data[0] || 1;
    },
  },
  [Request.GetValuesPerMessage]: {
    key: Request.GetValuesPerMessage,
    type: RequestType.Predefined,
    isConnectionInfoRequest: true,
    specialRequestId: 3,
    decodeDoubleByte: true,
    parser: (response: number[]): number => response[0],
  },

  // Custom

  [Request.GetFirmwareVersion]: {
    key: Request.GetFirmwareVersion,
    type: RequestType.Custom,
    specialRequestId: 86, // Hex: 56
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): string =>
      "v" + response[0] + "." + response[1] + "." + response[2],
  },
  [Request.IdentifyBoard]: {
    key: Request.IdentifyBoard,
    type: RequestType.Custom,
    specialRequestId: 66, // Hex: 42
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): number[] => response.slice(0, 4),
  },
  [Request.GetSerialNumber]: {
    key: Request.GetSerialNumber,
    type: RequestType.Custom,
    specialRequestId: 83, // Hex: 53
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): string =>
      response
        .map((value) => value.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase(),
  },
  [Request.GetFirmwareVersionAndHardwareUid]: {
    key: Request.GetFirmwareVersionAndHardwareUid,
    type: RequestType.Custom,
    isConnectionInfoRequest: true,
    specialRequestId: 67, // Hex: 43
  },
  [Request.GetNumberOfSupportedComponents]: {
    key: Request.GetNumberOfSupportedComponents,
    type: RequestType.Custom,
    specialRequestId: 77, // Hex: 4D
    decodeDoubleByte: true,
    parser: (response: number[]): Record<number, number> => {
      const componentCounts = {};

      Object.values(BlockMap).forEach((blockDef: IBlockDefinition) => {
        if (blockDef.componentCountResponseIndex !== undefined) {
          componentCounts[blockDef.block] =
            response[blockDef.componentCountResponseIndex] || 0;
        }
      });

      return componentCounts;
    },
  },
  [Request.GetNumberOfSupportedPresets]: {
    key: Request.GetNumberOfSupportedPresets,
    type: RequestType.Custom,
    specialRequestId: 80, // Hex: 50
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): number => response[0],
  },
  [Request.GetBootloaderSupport]: {
    key: Request.GetBootloaderSupport,
    type: RequestType.Custom,
    specialRequestId: 81, // Hex: 51
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): boolean => response[0] === 1,
  },
  [Request.GetStagedUpdateSupport]: {
    key: Request.GetStagedUpdateSupport,
    type: RequestType.Custom,
    specialRequestId: 82, // Hex: 52
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    parser: (response: number[]): boolean => response[0] === 1,
  },
  [Request.Reboot]: {
    key: Request.Reboot,
    type: RequestType.Custom,
    isConnectionInfoRequest: true,
    expectsNoResponse: true,
    specialRequestId: 127, // Hex: 7F
  },
  [Request.BootloaderMode]: {
    key: Request.BootloaderMode,
    type: RequestType.Custom,
    isConnectionInfoRequest: true,
    expectsNoResponse: true,
    specialRequestId: 85, // Hex: 55
  },
  [Request.FactoryReset]: {
    key: Request.FactoryReset,
    type: RequestType.Custom,
    isConnectionInfoRequest: true,
    expectsNoResponse: true,
    specialRequestId: 68, // Hex: 44
  },
  [Request.ConfigUnlock]: {
    key: Request.ConfigUnlock,
    type: RequestType.Configuration,
    isConnectionInfoRequest: true,
    decodeDoubleByte: true,
    responseEmbedsRequest: true,
    getPayload: (config: IRequestConfig): number[] => [
      MessageStatus.Request,
      0,
      Wish.Set,
      Amount.Single,
      Block.Global,
      CONFIG_UNLOCK_SECTION,
      ...convertValueToDoubleByte(config.index),
      ...convertValueToDoubleByte(Number(config.value)),
    ],
  },
  [Request.Backup]: {
    key: Request.Backup,
    type: RequestType.Custom,
    specialRequestId: 27, // Hex: 1B
    hasMultiPartResponse: true,
    isSystemOperation: true,
  },

  // Configuration requests

  [Request.GetValue]: {
    key: Request.GetValue,
    type: RequestType.Configuration,
    decodeDoubleByte: true,
    responseEmbedsRequest: true,
    getPayload: (config: IRequestConfig, state: IDeviceState): number[] => {
      const payload = [
        MessageStatus.Request,
        0, // msg part
        Wish.Get,
        Amount.Single,
        config.block,
        config.section,
      ];

      if (state.valueSize === 1) {
        payload.push(config.index);
      } else {
        payload.push(
          ...convertValueToDoubleByte(config.index), // 2 byte index
          0, // new value MSB (unused, but required)
          0, // new value LSB (unused, but required)
        );
      }

      return payload;
    },
  },
  [Request.SetValue]: {
    key: Request.SetValue,
    type: RequestType.Configuration,
    decodeDoubleByte: true,
    responseEmbedsRequest: true,
    getPayload: (config: IRequestConfig, state: IDeviceState): number[] => {
      const payload = [
        MessageStatus.Request,
        0, // msg part
        Wish.Set,
        Amount.Single,
        config.block,
        config.section,
      ];

      if (state.valueSize === 1) {
        payload.push(config.index, config.value); // Two byte protocol requires value to be sent
      } else {
        payload.push(
          ...convertValueToDoubleByte(config.index), // 2 byte index
          ...convertValueToDoubleByte(config.value), // 2 byte value
        );
      }
      return payload;
    },
  },
  [Request.GetSectionValues]: {
    key: Request.GetSectionValues,
    type: RequestType.Configuration,
    decodeDoubleByte: true,
    responseEmbedsRequest: true,
    hasMultiPartResponse: true,
    getPayload: (config: IRequestConfig, state: IDeviceState): number[] => {
      // Legacy 1-byte protocol uses 0x7F to ask the board to stream all
      // message parts. Modern 2-byte protocol reserves 0x7E so it can append
      // an extra ACK response containing the original request.
      const payload = [
        MessageStatus.Request,
        state.valueSize === 1 ? 127 : 126,
        Wish.Get,
        Amount.All,
        config.block,
        config.section,
      ];

      if (state.valueSize === 1) {
        payload.push(0);
      } else {
        payload.push(
          0, // 2 byte index
          0, // 2 byte index
          0, // new value MSB (unused, but required)
          0, // new value LSB (unused, but required)
        );
      }

      return payload;
    },
  },

  // Internal request types, not sent to the board

  [Request.RestoreBackup]: {
    key: Request.RestoreBackup,
    type: RequestType.Custom,
    isSystemOperation: true,
  },
  [Request.FirmwareUpdate]: {
    key: Request.FirmwareUpdate,
    type: RequestType.Custom,
    isSystemOperation: true,
    expectsNoResponse: true,
  },
};

export const findSectionDefinitionByConfig = (
  config: IRequestConfig,
): ISectionDefinition | undefined => {
  const blockDef = BlockMap[config.block];
  if (!blockDef) {
    throw new Error(`Missing block definition for block "${config.block}"`);
  }

  const matchSection = (def: ISectionDefinition) =>
    def.section === config.section;
  const isSettingType = (def: ISectionDefinition) =>
    def.type === SectionType.Setting;
  const matchesSettingIndex = (def: ISectionSetting) =>
    def.settingIndex === config.index;

  return Object.values(blockDef.sections).find(
    (def) =>
      matchSection(def) &&
      (!isSettingType(def) || matchesSettingIndex(def as ISectionSetting)),
  );
};
