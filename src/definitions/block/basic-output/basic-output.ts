import { markRaw } from "vue";
import {
  ISectionDefinition,
  FormInputComponent,
  SectionType,
  Block,
} from "../../interface";

import { makeOutputMidiSections } from "../output-midi-sections";
import DeviceForm from "../../device/DeviceForm.vue";
import DeviceGridWithSettings from "../../device/DeviceGridWithSettings.vue";
import RouteWrapper from "../../../components/RouteWrapper.vue";
import BasicOutputIcon from "./BasicOutputIcon.vue";

const commonSectionGroup = {
  key: "common",
  title: "Common",
  helpText: "Applies to both OSC and MIDI.",
};

const sections: Dictionary<ISectionDefinition> = {
  OutputState: {
    key: "outputState",
    sectionGroup: commonSectionGroup,
    type: SectionType.Value,
    section: 0,
    component: FormInputComponent.Toggle,
    label: "Output state",
    helpText: `Turns the output on or off.`,
    block: Block.BasicOutput,
  },
  // Settings definitions
  PulseWithMidiClock: {
    block: Block.BasicOutput,
    key: "pulseWithMidiClock",
    type: SectionType.Setting,
    section: 2,
    settingIndex: 0,
    component: FormInputComponent.Toggle,
    label: "Pulse with MIDI clock",
    helpText: `When enabled, incoming MIDI Clock messages toggle outputs that have a pulse speed. When disabled, outputs hold their set level.`,
  },
  StartupAnimation: {
    key: "startupAnimation",
    type: SectionType.Setting,
    section: 2,
    settingIndex: 2,
    component: FormInputComponent.Toggle,
    label: "Start-up animation",
    helpText: `Enables or disables output animation when the device is powered on.`,
    block: Block.BasicOutput,
  },
  UseMidiProgramChangeOffset: {
    key: "useMidiProgramChangeOffset",
    type: SectionType.Setting,
    section: 2,
    settingIndex: 3,
    component: FormInputComponent.Toggle,
    label: "Use MIDI Program Change Offset",
    helpText: `When enabled, current internal Program Change Offset will be appended to configured activation ID, if the output is configured to react to Program Change.`,
    block: Block.BasicOutput,
  },
  ...makeOutputMidiSections(Block.BasicOutput, {
    activationId: 3,
    controlType: 5,
    activationValue: 6,
    midiChannel: 7,
  }),
};

export const BasicOutputBlock: IBlockDefinition = {
  block: Block.BasicOutput,
  title: "Basic output",
  pluralTitle: "Basic outputs",
  routeName: "device-basic-outputs",
  iconComponent: markRaw(BasicOutputIcon),
  componentCountResponseIndex: 3,
  sections,
  routes: [
    {
      path: "basic-outputs",
      alias: "outputs",
      name: "device-basic-outputs",
      component: RouteWrapper,
      redirect: { name: "device-basic-outputs-list" },
      children: [
        {
          path: "list",
          name: "device-basic-outputs-list",
          component: DeviceGridWithSettings,
          props: {
            block: Block.BasicOutput,
            routeName: "device-basic-outputs-form",
            segmentGrid: true,
          },
        },
        {
          path: ":index",
          alias: "outputs/:index",
          name: "device-basic-outputs-form",
          component: DeviceForm,
          props: {
            block: Block.BasicOutput,
          },
        },
      ],
    },
  ],
};
