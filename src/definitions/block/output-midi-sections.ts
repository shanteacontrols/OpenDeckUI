import {
  Block,
  FormInputComponent,
  HideOutputActivationIdOnControlTypes,
  HideOutputActivationValueOnControlTypes,
  HideOutputMidiChannelOnControlTypes,
  ISectionDefinition,
  OutputControlMode,
  SectionType,
} from "../interface";

const midiSectionGroup = {
  key: "midi",
  title: "MIDI",
  helpText: "Applies only to MIDI messages.",
};

export const makeOutputMidiSections = (
  block: Block,
  sections: {
    activationId: number;
    controlType: number;
    activationValue: number;
    midiChannel: number;
  },
): Dictionary<ISectionDefinition> => ({
  ActivationId: {
    showIf: (formState: FormState): boolean =>
      !HideOutputActivationIdOnControlTypes.includes(formState.controlType),
    key: "activationId",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: sections.activationId,
    component: FormInputComponent.Input,
    min: 0,
    max: 127,
    label: "MIDI activation ID",
    helpText: ``,
    block,
  },
  ControlType: {
    key: "controlType",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: sections.controlType,
    component: FormInputComponent.Select,
    options: [
      {
        value: OutputControlMode.MidiInNoteMultiValue,
        text: "MIDI in / Note (Multi value)",
      },
      {
        value: OutputControlMode.MidiInCcMultiValue,
        text: "MIDI in / CC (Multi value)",
      },
      {
        value: OutputControlMode.MidiInNoteSingleValue,
        text: "MIDI in / Note (Single value)",
      },
      {
        value: OutputControlMode.MidiInCcSingleValue,
        text: "MIDI in / CC (Single value)",
      },
      {
        value: OutputControlMode.LocalNoteMultiValue,
        text: "Local / Note (Multi value)",
      },
      {
        value: OutputControlMode.LocalCcMultiValue,
        text: "Local / CC (Multi value)",
      },
      {
        value: OutputControlMode.LocalNoteSingleValue,
        text: "Local / Note (Single value)",
      },
      {
        value: OutputControlMode.LocalCcSingleValue,
        text: "Local / CC (Single value)",
      },
      {
        value: OutputControlMode.ProgramChange,
        text: "Program change",
      },
      {
        value: OutputControlMode.PresetChange,
        text: "Preset",
      },
      {
        value: OutputControlMode.Static,
        text: "Static / constantly on",
      },
    ],
    label: "MIDI control type",
    helpText: ``,
    block,
  },
  ActivationValue: {
    showIf: (formState: FormState): boolean =>
      !HideOutputActivationValueOnControlTypes.includes(formState.controlType),
    key: "activationValue",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    section: sections.activationValue,
    component: FormInputComponent.Input,
    min: 0,
    max: 127,
    label: "MIDI activation value",
    helpText: "",
    block,
  },
  MidiChannel: {
    showIf: (formState: FormState): boolean =>
      !HideOutputMidiChannelOnControlTypes.includes(formState.controlType),
    key: "midiChannel",
    sectionGroup: midiSectionGroup,
    type: SectionType.Value,
    block,
    section: sections.midiChannel,
    component: FormInputComponent.Input,
    min: 1,
    max: 17,
    label: "MIDI channel",
    helpText:
      "Setting the channel to value 17 will ignore the specified MIDI channel.",
  },
});
