export enum MidiConnectionState {
  Closed = "closed",
  Pending = "pending",
  Unavailable = "unavailable",
  Open = "open",
}

export interface IMidiState {
  connectionState: MidiConnectionState;
  inputs: Array<Input>;
  outputs: Array<Output>;
  log: boolean;
  isWebMidiSupported: boolean;
}
