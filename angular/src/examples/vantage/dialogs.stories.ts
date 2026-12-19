// Examples › Vantage › Dialogs: each of the example product's dialogs, open on the screen it opens over, and its states
// the accessibility check should read (src/stories/vantage.ts says how a story opens on one). The screens are in
// screens.stories.ts.
import type { Meta } from "@storybook/angular";
import { opensOn, sell, sellByHand, typeFund, vantageMeta, type VantageStory as Story } from "../../stories/vantage";
import type { DialogState, Store } from "./app/store";
import type { VantageExample } from "./mount";

const meta: Meta<VantageExample> = { ...vantageMeta, title: "Examples/Vantage/Dialogs", tags: ["play-fn"] };
export default meta;

/** A sale by hand that is no longer the recommendation. */
const changed = (s: Store) => typeFund(s, sellByHand(s), 12000);

/** A dialog that opens over a recommended sale. */
const overSale = (dialog: DialogState) => (s: Store) => {
  sell(s);
  s.dialog.set(dialog);
};

export const TaxBracket: Story = {
  name: "Change tax bracket",
  ...opensOn([["dialog", "Change tax bracket"], ["radio", "Single"]], { steps: overSale({ kind: "tax" }) }),
};

export const TaxBracketRange: Story = {
  name: "Change tax bracket, an income range chosen",
  ...opensOn([["dialog", "Change tax bracket"], /^\s*This will set your tax bracket to/], {
    steps: (s) => {
      s.setBracket({ status: "single", row: 2 });
      overSale({ kind: "tax" })(s);
    },
  }),
};

export const TargetAllocation: Story = {
  name: "Set target allocation",
  ...opensOn([["dialog", "Set target allocation"], ["textbox", "Stocks, percent"]], { steps: overSale({ kind: "target" }) }),
};

export const TargetAllocationNot100: Story = {
  name: "Set target allocation, not 100%",
  ...opensOn([["dialog", "Set target allocation"], /^Allocations must total 100% \(current/], {
    steps: overSale({ kind: "target" }),
    fill: { "Stocks, percent": "20" },
  }),
};

export const CostBasisMethod: Story = {
  name: "Choose a cost basis method",
  ...opensOn([["dialog", "Choose a cost basis method"], ["radio", /^Specific identification/]], {
    steps: (s) => s.dialog.set({ kind: "method", fundId: sellByHand(s) }),
  }),
};

export const CostBasisMethodIra: Story = {
  name: "Choose a cost basis method, traditional IRA",
  ...opensOn([["dialog", "Choose a cost basis method"], /Not available in a traditional IRA/], {
    steps: (s) => s.dialog.set({ kind: "method", fundId: sellByHand(s, "traditional-ira") }),
  }),
};

export const Reset: Story = {
  name: "Reset to system recommendation?",
  ...opensOn([["dialog", "Reset to system recommendation?"]], {
    steps: (s) => {
      changed(s);
      s.dialog.set({ kind: "reset" });
    },
  }),
};

export const SwitchMode: Story = {
  name: "Switch to Automated mode?",
  ...opensOn([["dialog", "Switch to Automated mode?"], ["button", "Discard and switch"]], {
    steps: (s) => {
      changed(s);
      s.chooseMode("automated");
    },
  }),
};

export const SwitchAccount: Story = {
  name: "Switch to the traditional IRA?",
  ...opensOn([["dialog", "Switch to the traditional IRA?"]], {
    steps: (s) => {
      changed(s);
      s.chooseAccount("traditional-ira");
    },
  }),
};

export const DeleteScenario: Story = {
  name: "Delete Scenario 2?",
  ...opensOn([["alertdialog", "Delete Scenario 2?"]], {
    steps: (s) => {
      sell(s);
      s.goToScenarios();
      s.dialog.set({ kind: "delete", scenarioId: s.scenarios()[1].recipe.id });
    },
  }),
};

export const DemoSettings: Story = {
  name: "Demo settings",
  ...opensOn([["dialog", "Demo settings"], /^The accounts, funds and figures are fictional/], { steps: overSale({ kind: "demo" }) }),
};

export const DemoSettingsCleared: Story = {
  name: "Demo settings, coach marks cleared",
  ...opensOn([["dialog", "Demo settings"], /^All coach marks cleared$/], { steps: overSale({ kind: "demo" }), press: "Clear all coach marks" }),
};

export const DemoSettingsReset: Story = {
  name: "Demo settings, asking before a reset",
  ...opensOn([["dialog", "Demo settings"], /^Reset all demo data\?/], { steps: overSale({ kind: "demo" }), press: "Reset demo" }),
};
