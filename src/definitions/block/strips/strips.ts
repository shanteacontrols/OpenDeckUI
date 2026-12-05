import { markRaw } from "vue";
import {
  Block,
  FormInputComponent,
  IBlockDefinition,
  SectionType,
} from "../../interface";
import DeviceForm from "../../device/DeviceForm.vue";
import DeviceGridWithSettings from "../../device/DeviceGridWithSettings.vue";
import { deviceState } from "../../device/device-store/state";
import { makeOutputMidiSections } from "../output-midi-sections";
import StripIcon from "./StripIcon.vue";
import StripRoutes from "./StripRoutes.vue";

export const StripsBlock: IBlockDefinition = {
  block: Block.Strips,
  title: "Pixel",
  pluralTitle: "LED strips",
  routeName: "device-strips",
  iconComponent: markRaw(StripIcon),
  componentCountResponseIndex: 5,
  sections: {
    TestColor: {
      block: Block.Strips,
      key: "testColor",
      type: SectionType.Value,
      section: 0,
      sectionGroup: { key: "test", title: "Test", helpText: "" },
      component: FormInputComponent.Select,
      label: "Pixel color",
      helpText: "Tests this pixel at full brightness.",
      options: [
        { value: 0, text: "Off" },
        { value: 1, text: "Red" },
        { value: 2, text: "Green" },
        { value: 3, text: "Yellow" },
        { value: 4, text: "Blue" },
        { value: 5, text: "Magenta" },
        { value: 6, text: "Cyan" },
        { value: 7, text: "White" },
        { value: 8, text: "Custom color", displayOnly: true },
      ],
    },
    ChainLength: {
      block: Block.Strips,
      key: "chainLength",
      type: SectionType.Setting,
      section: 1,
      settingIndex: 3,
      component: FormInputComponent.Input,
      label: "Chain length",
      helpText: "Number of pixels in the chain for this preset.",
      min: 1,
      get max(): number {
        return deviceState.stripMaxLength;
      },
      onLoad: (length: number): void => {
        deviceState.numberOfComponents[Block.Strips] = length;
        const view = deviceState.viewSettings[Block.Strips];
        view.currentPage = Math.min(
          view.currentPage,
          Math.ceil(length / view.itemsPerPage),
        );
      },
    },
    PixelFormat: {
      block: Block.Strips,
      key: "pixelFormat",
      type: SectionType.Setting,
      section: 1,
      settingIndex: 5,
      component: FormInputComponent.Select,
      label: "Pixel format",
      helpText: "Choose the channel order specified for your strip.",
      options: [
        { value: 0, text: "GRB" },
        { value: 1, text: "RGB" },
        { value: 2, text: "GRBW" },
        { value: 3, text: "RGBW" },
        { value: 4, text: "WRGB" },
      ],
    },
    PulseWithMidiClock: {
      block: Block.Strips,
      key: "pulseWithMidiClock",
      type: SectionType.Setting,
      section: 1,
      settingIndex: 0,
      component: FormInputComponent.Toggle,
      label: "Pulse with MIDI clock",
      helpText: "",
    },
    StartupAnimation: {
      block: Block.Strips,
      key: "startupAnimation",
      type: SectionType.Setting,
      section: 1,
      settingIndex: 1,
      component: FormInputComponent.Toggle,
      label: "Start-up animation",
      helpText: "",
    },
    UseMidiProgramChangeOffset: {
      block: Block.Strips,
      key: "useMidiProgramChangeOffset",
      type: SectionType.Setting,
      section: 1,
      settingIndex: 2,
      component: FormInputComponent.Toggle,
      label: "Use MIDI Program Change Offset",
      helpText: "",
    },
    ...makeOutputMidiSections(Block.Strips, {
      activationId: 2,
      controlType: 3,
      activationValue: 4,
      midiChannel: 5,
    }),
  },
  routes: [
    {
      path: "strips",
      name: "device-strips",
      component: StripRoutes,
      redirect: { name: "device-strips-list" },
      children: [
        {
          path: "list",
          name: "device-strips-list",
          component: DeviceGridWithSettings,
          props: {
            block: Block.Strips,
            routeName: "device-strips-form",
          },
        },
        {
          path: ":index",
          name: "device-strips-form",
          component: DeviceForm,
          props: { block: Block.Strips },
        },
      ],
    },
  ],
};
