import { markRaw } from "vue";
import {
  IBlockDefinition,
  ISectionDefinition,
  SectionType,
  FormInputComponent,
  HideBasicInputVelocityOnTypes,
  HideBasicInputMidiIdOnTypes,
  HideBasicInputMidiChannelOnTypes,
  Block,
  BasicInputMessageType,
} from "../../interface";

import RouteWrapper from "../../../components/RouteWrapper.vue";
import DeviceForm from "../../device/DeviceForm.vue";
import DeviceGrid from "../../device/DeviceGrid.vue";
import BasicInputIcon from "./BasicInputIcon.vue";

const commonSectionGroup = {
  key: "common",
  title: "Common",
  helpText: "Applies to both OSC and MIDI.",
};

const midiSectionGroup = {
  key: "midi",
  title: "MIDI",
  helpText: "Applies only to MIDI messages.",
};

const sections: Dictionary<ISectionDefinition> = {
  Type: {
    block: Block.BasicInput,
    key: "type",
    sectionGroup: commonSectionGroup,
    type: SectionType.Value,
    section: 0,
    component: FormInputComponent.Select,
    colspan: 2,
    options: [
      { value: 0, text: "Momentary" },
      { value: 1, text: "Latching" },
    ],
    label: "Type",
    helpText: `Momentary follows the press and release of the input. Latching toggles the state on each press. The default is momentary. OSC uses the selected type. Some MIDI message types override it.`,
  },
  MidiMessage: {
    key: "messageType",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: 1,
    component: FormInputComponent.Select,
    options: [
      { value: BasicInputMessageType.Note, text: "Note" },
      { value: BasicInputMessageType.ProgramChange, text: "Program Change" },
      {
        value: BasicInputMessageType.ProgramChangeInc,
        text: "Program Change Inc",
      },
      {
        value: BasicInputMessageType.ProgramChangeDec,
        text: "Program Change Dec",
      },
      {
        value: BasicInputMessageType.ProgramChangeOffsetInc,
        text: "Program Change Offset Increment",
      },
      {
        value: BasicInputMessageType.ProgramChangeOffsetDec,
        text: "Program Change Offset Decrement",
      },
      { value: BasicInputMessageType.ControlChange, text: "CC" },
      { value: BasicInputMessageType.ControlChangeOff, text: "CC/0 Off" },
      { value: BasicInputMessageType.MmcStop, text: "MMC Stop" },
      { value: BasicInputMessageType.MmcPlay, text: "MMC Play" },
      { value: BasicInputMessageType.MmcPlayStop, text: "MMC Play/Stop" },
      { value: BasicInputMessageType.MmcRecord, text: "MMC Record" },
      { value: BasicInputMessageType.MmcPause, text: "MMC Pause" },
      { value: BasicInputMessageType.RealTimeClock, text: "Real Time Clock" },
      { value: BasicInputMessageType.RealTimeStart, text: "Real Time Start" },
      {
        value: BasicInputMessageType.RealTimeContinue,
        text: "Real Time Continue",
      },
      { value: BasicInputMessageType.RealTimeStop, text: "Real Time Stop" },
      {
        value: BasicInputMessageType.RealTimeActiveSensing,
        text: "Real Time Active Sensing",
      },
      {
        value: BasicInputMessageType.RealTimeSystemReset,
        text: "Real Time System Reset",
      },
      { value: BasicInputMessageType.None, text: "None" },
      { value: BasicInputMessageType.PresetChange, text: "Preset Change" },
      {
        value: BasicInputMessageType.MultiValueIncResetNote,
        text: "Multi Value IncReset Note",
      },
      {
        value: BasicInputMessageType.MultiValueIncDecNote,
        text: "Multi Value IncDec Note",
      },
      {
        value: BasicInputMessageType.MultiValueIncResetCC,
        text: "Multi Value IncReset CC",
      },
      {
        value: BasicInputMessageType.MultiValueIncDecCC,
        text: "Multi Value IncDec CC",
      },
      { value: BasicInputMessageType.NoteOffOnly, text: "Note Off Only" },
      { value: BasicInputMessageType.ControlChange0Only, text: "CC/0 only" },
      { value: BasicInputMessageType.BpmInc, text: "BPM Inc" },
      { value: BasicInputMessageType.BpmDec, text: "BPM Dec" },
    ],
    label: "MIDI message type",
    helpText: ``,
    block: Block.BasicInput,
  },
  MidiChannel: {
    showIf: (formState: FormState): boolean =>
      !HideBasicInputMidiChannelOnTypes.includes(formState.messageType),
    key: "midiChannel",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    block: Block.BasicInput,
    section: 4,
    component: FormInputComponent.Input,
    min: 1,
    max: 17,
    label: "MIDI channel",
    helpText:
      "Setting the channel to value 17 will cause sending of data on each MIDI channel.",
  },
  MidiId: {
    showIf: (formState: FormState): boolean =>
      !HideBasicInputMidiIdOnTypes.includes(formState.messageType),
    key: "midiId",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: 2,
    component: FormInputComponent.Input,
    min: 0,
    max: 127,
    label: "MIDI ID",
    helpText: "",
    block: Block.BasicInput,
  },
  Preset: {
    showIf: (formState: FormState): boolean =>
      formState.messageType == BasicInputMessageType.PresetChange,
    key: "preset",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: 2,
    component: FormInputComponent.Input,
    min: 0,
    max: 9,
    label: "Preset",
    helpText:
      "Preset to switch to once the switch is activated. Numbering starts from 0, so value 0 will load preset 1.",
    block: Block.BasicInput,
  },
  Value: {
    showIf: (formState: FormState): boolean =>
      !HideBasicInputVelocityOnTypes.includes(formState.messageType),
    key: "value",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: 3,
    component: FormInputComponent.Input,
    min: 1,
    max: 127,
    label: "MIDI value",
    helpText:
      "Velocity for notes, control value for CC, increment/decrement value for Multi Value message types or offset for Program Change.",
    block: Block.BasicInput,
  },
};

export const BasicInputBlock: IBlockDefinition = {
  block: Block.BasicInput,
  title: "Basic input",
  pluralTitle: "Basic inputs",
  routeName: "device-basic-inputs",
  iconComponent: markRaw(BasicInputIcon),
  componentCountResponseIndex: 0,
  sections,
  routes: [
    {
      path: "basic-inputs",
      alias: "switches",
      name: "device-basic-inputs",
      component: RouteWrapper,
      redirect: { name: "device-basic-inputs-list" },
      children: [
        {
          path: "list",
          name: "device-basic-inputs-list",
          component: DeviceGrid,
          props: {
            block: Block.BasicInput,
            routeName: "device-basic-inputs-form",
            segmentGrid: true,
          },
        },
        {
          path: ":index",
          alias: "switches/:index",
          name: "device-basic-inputs-form",
          component: DeviceForm,
          props: {
            block: Block.BasicInput,
          },
        },
      ],
    },
  ],
};
