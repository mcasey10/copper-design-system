// What each component takes and reports in code beyond its Figma definition (definitions/components.ts): the state
// inputs, the properties with no counterpart in code, and the inputs, events and slots that have no Figma property.
// Target-neutral names: a code target maps them to its own (in Angular an input is input(), an event is output()
// under its own name, and an input x with the event xChange is model(), bound as [(x)]).
// hover, pressed and focus are CSS in every target; disabled is a `disabled` input. This file keeps its own copies of
// Foundry's types (format/contract.ts). Components with no entry take only what their definition gives them.

/** What one component takes and reports in code, beyond what its Figma definition already says. Target-neutral. */
export interface ComponentContract {
  /**
   * State parts that code expresses with an input, part → input name, in the order the inputs are listed.
   * hover / pressed / focus are CSS in every target and never appear here. `disabled` is implied for any State
   * value containing it and comes after the listed inputs, unless it is listed (only to place it earlier).
   */
  stateInputs?: Record<string, string>;
  /** Figma variant axes or properties with no counterpart in code: Figma name → reason. */
  notInCode?: Record<string, string>;
  /** Inputs, events and slots with no Figma property, in the order a target lists them. */
  members?: readonly Member[];
}

export type Member =
  /** A value the application passes in: data or a setting. */
  | { input: string; note: string }
  /**
   * Something the component reports. Named for what happened: press, valueChange. An event named <x>Change,
   * where x is an input, reports a new value for x: the two form a two-way pair.
   */
  | { event: string; note: string }
  /** Content the application places inside: "default" for the main content, or a name. */
  | { slot: string; note: string };

/** Every component's contract, by its Figma name. */
export const CONTRACT: Record<string, ComponentContract> = {
  "Controls/Button": {
    members: [
      { event: "press", note: "The button was activated: a click, Enter or Space. Never while disabled." },
      { input: "type", note: "button (the default) or submit, for the native button inside." },
    ],
  },
  "Controls/Checkbox": {
    // checked (the variant property Checked) and checkedChange form a two-way pair: in Angular one model(), [(checked)].
    members: [
      {
        event: "checkedChange",
        note: "The user checked or unchecked the box: a click on the box or its label, or Space. Never while disabled.",
      },
    ],
  },
  "Input/Text field": {
    // When invalid is true, the field shows Helper as the error message.
    stateInputs: { error: "invalid" },
    notInCode: { Content: "In code the field shows its placeholder whenever the value is empty, so there is nothing to choose." },
    members: [{ event: "valueChange", note: "The value changed as the user typed." }],
  },
  "Input/Amount input": {
    // When invalid is true, the field shows Helper as the error message. value (the text property Value) and
    // valueChange form a two-way pair: in Angular one model(), [(value)].
    stateInputs: { error: "invalid" },
    members: [
      {
        event: "valueChange",
        note:
          "The amount changed: reported, formatted, when the field loses focus or the user presses Enter. What is " +
          "typed is read as written, a decimal point marking cents (25000 is $25,000.00, 150.5 is $150.50); text " +
          "that isn't an amount is reported as typed.",
      },
    ],
  },
};
