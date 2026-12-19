// Examples › Vantage › Screens: every screen of the example product, and each of its states the accessibility check
// should read, each story opening directly on it (src/stories/vantage.ts says how). The dialogs are in
// dialogs.stories.ts; the whole app, and its review's tests, in vantage.stories.ts.
import type { Meta } from "@storybook/angular";
import { opensOn, sell, sellByHand, typeFund, vantageMeta, type Shows, type VantageStory as Story } from "../../stories/vantage";
import type { Store } from "./app/store";
import { shares3 } from "./app/words";
import type { VantageExample } from "./mount";

const meta: Meta<VantageExample> = { ...vantageMeta, title: "Examples/Vantage/Screens", tags: ["play-fn"] };
export default meta;

const TRADITIONAL = "traditional-ira";
const ROTH = "roth-ira";
const REVIEW: Shows = ["button", "Review order"];
/** What Why? says on an IRA. */
const WHY: Shows = /threshold where this penalty could apply/;
const page = (name: string): Shows => ["heading", name];

/** A sale, reviewed and submitted. */
function order(s: Store, amount?: number, accountId?: string): void {
  sell(s, amount, accountId);
  s.reviewSale();
  s.submitOrder();
}

/** A sale by hand whose first fund is sold by Spec ID, its lots open. Returns the fund. */
function chooseLots(s: Store): string {
  const fund = sellByHand(s);
  s.setMethod(fund, "SpecID");
  s.toggleLots(fund, true);
  return fund;
}

const lotsOf = (s: Store, fundId: string) => s.account().holdings.find((h) => h.fund_id === fundId)!.lots;

// Entry and Automated

export const Entry: Story = {
  name: "Entry, with an amount",
  ...opensOn([["textbox", "How much would you like to sell?"], ["button", "Get recommendation"]], { steps: (s) => s.leaveAmount("$25,000.00", 25000) }),
};

export const Automated: Story = {
  name: "Automated",
  ...opensOn([["textbox", "Total sell amount"], REVIEW], { steps: (s) => sell(s) }),
};

export const AutomatedTraditionalIra: Story = {
  name: "Automated, traditional IRA",
  ...opensOn([/Remaining 2026 RMD/, /^Est\. ordinary income tax$/, REVIEW], { steps: (s) => sell(s, 25000, TRADITIONAL) }),
};

export const AutomatedRothIra: Story = {
  name: "Automated, Roth IRA",
  ...opensOn([/^Tax-free/, REVIEW], { steps: (s) => sell(s, 25000, ROTH) }),
};

export const AutomatedBreakdown: Story = {
  name: "Automated, Breakdown open",
  ...opensOn([/^Total estimated tax$/], { steps: (s) => sell(s), press: "Breakdown" }),
};

export const AutomatedWhy: Story = {
  name: "Automated, Why? open",
  ...opensOn([WHY], { steps: (s) => sell(s, 25000, TRADITIONAL), press: "Why?" }),
};

export const AutomatedTip: Story = {
  name: "Automated, a coach mark open",
  ...opensOn([["button", "Got it"]], { steps: (s) => sell(s), press: "Tip: Optimization priority" }),
};

export const AutomatedOver: Story = {
  name: "Automated, more than the account holds",
  ...opensOn([/^The Roth IRA holds/, /^No recommendation/], { steps: (s) => sell(s, 200000, ROTH) }),
};

// Manual

export const ManualEmpty: Story = {
  name: "Manual, no fund chosen",
  ...opensOn([["button", /^Sell/]], { steps: (s) => s.chooseMode("manual") }),
};

export const Manual: Story = {
  name: "Manual",
  ...opensOn([["textbox", "Sell amount, SGF01"], REVIEW], { steps: (s) => void sellByHand(s) }),
};

export const ManualTraditionalIra: Story = {
  name: "Manual, traditional IRA",
  ...opensOn([["textbox", /^Sell amount/], /Remaining 2026 RMD/], { steps: (s) => void sellByHand(s, TRADITIONAL) }),
};

export const ManualOver: Story = {
  name: "Manual, more than is held of a fund",
  ...opensOn([/^You hold/], { steps: (s) => typeFund(s, sellByHand(s), 300000) }),
};

export const ManualNoLots: Story = {
  name: "Manual, Spec ID with no lots chosen",
  ...opensOn([/^Enter lot quantities for all Spec ID funds/], {
    steps: (s) => {
      const fund = sellByHand(s);
      s.setMethod(fund, "SpecID");
      s.sellAll(fund, false);
    },
  }),
};

// Lot detail

export const LotDetail: Story = {
  name: "Lot detail",
  ...opensOn([/^Price as of/], { steps: (s) => s.toggleLots(sellByHand(s), true) }),
};

export const LotDetailAccounts: Story = {
  name: "Lot detail, the other accounts open to look at",
  ...opensOn([/^Price as of/, /^SXF06$/], {
    steps: (s) => {
      s.toggleLots(sellByHand(s), true);
      s.setViewing(TRADITIONAL, true);
      s.setViewing(ROTH, true);
    },
  }),
};

export const LotDetailSpecId: Story = {
  name: "Lot detail, Spec ID, a lot worth waiting for",
  ...opensOn([/^Wait & save/, /^Your estimated tax goes down/], {
    steps: (s) => {
      const fund = chooseLots(s);
      const lot = lotsOf(s, fund).find((l) => l.wait_and_save_flag)!;
      s.leaveLot(fund, lot.lot_id, shares3(lot.shares), lot.shares);
    },
  }),
};

export const LotDetailOver: Story = {
  name: "Lot detail, more shares than a lot has",
  ...opensOn([/^This lot has/, /^Enter no more shares/], {
    steps: (s) => {
      const fund = chooseLots(s);
      const lot = lotsOf(s, fund)[0];
      s.leaveLot(fund, lot.lot_id, shares3(lot.shares + 100), lot.shares + 100);
    },
  }),
};

export const LotDetailAverageCost: Story = {
  name: "Lot detail, average cost",
  ...opensOn([/^Whole holding, at average cost$/], {
    steps: (s) => {
      const fund = sellByHand(s);
      s.setMethod(fund, "AvgCost");
      s.toggleLots(fund, true);
    },
  }),
};

// Scenario Analysis

const compare = (s: Store, accountId?: string) => {
  sell(s, 25000, accountId);
  s.goToScenarios();
};
const THIRD: Shows = ["button", "More options for Scenario 3"];

export const ScenarioAnalysis: Story = {
  name: "Scenario Analysis, three scenarios",
  ...opensOn([page("Scenario Analysis"), THIRD], { steps: (s) => compare(s) }),
};

export const ScenariosIra: Story = {
  name: "Scenario Analysis, traditional IRA, Why? open",
  ...opensOn([WHY, THIRD],{ steps: (s) => compare(s, TRADITIONAL), press: "Why?" }),
};

export const ScenariosRoth: Story = {
  name: "Scenario Analysis, Roth IRA",
  ...opensOn([/^Tax-free \(qualified\)$/, THIRD], { steps: (s) => compare(s, ROTH) }),
};

export const ScenariosBreakdown: Story = {
  name: "Scenario Analysis, Breakdown open",
  ...opensOn([/^Total estimated tax$/], { steps: (s) => compare(s), press: "Breakdown" }),
};

export const ScenariosMenu: Story = {
  name: "Scenario Analysis, a scenario's menu open",
  ...opensOn([/^Duplicate$/], { steps: (s) => compare(s), press: "More options for Scenario 1" }),
};

export const ScenariosRefused: Story = {
  name: "Scenario Analysis, no room to duplicate",
  ...opensOn([/^Three scenarios are saved/], {
    steps: (s) => {
      compare(s);
      s.duplicateScenario(s.scenarios()[0].recipe.id);
    },
  }),
};

export const ScenariosOne: Story = {
  name: "Scenario Analysis, one scenario",
  ...opensOn([["button", "Add scenario"]], {
    steps: (s) => {
      compare(s);
      for (const { recipe } of s.scenarios().slice(1)) s.deleteScenario(recipe.id);
    },
  }),
};

export const ScenariosNone: Story = {
  name: "Scenario Analysis, no scenarios",
  ...opensOn([page("No scenarios to compare")], {
    steps: (s) => {
      compare(s);
      for (const { recipe } of s.scenarios()) s.deleteScenario(recipe.id);
    },
  }),
};

// The order

const review = (s: Store, accountId?: string) => {
  sell(s, 25000, accountId);
  s.reviewSale();
};
const SUBMIT: Shows = ["button", "Submit order"];

export const ReviewOrder: Story = {
  name: "Review order",
  ...opensOn([page("Review order"), SUBMIT], { steps: (s) => review(s) }),
};

export const ReviewOrderBreakdown: Story = {
  name: "Review order, Breakdown open",
  ...opensOn([/^Total estimated tax$/, SUBMIT], { steps: (s) => review(s), press: "Breakdown" }),
};

export const ReviewOrderIra: Story = {
  name: "Review order, traditional IRA, Why? open",
  ...opensOn([WHY, SUBMIT],{ steps: (s) => review(s, TRADITIONAL), press: "Why?" }),
};

export const ReviewOrderRoth: Story = {
  name: "Review order, Roth IRA, Breakdown open",
  ...opensOn([/^Early withdrawal penalty$/, SUBMIT], { steps: (s) => review(s, ROTH), press: "Breakdown" }),
};

const SUBMITTED: Shows = page("Order submitted");

export const OrderSubmitted: Story = {
  name: "Order submitted",
  ...opensOn([SUBMITTED, /^You saved an estimated/], { steps: (s) => order(s) }),
};

export const OrderSubmittedIra: Story = {
  name: "Order submitted, traditional IRA",
  ...opensOn([SUBMITTED, /^Est\. ordinary income tax$/], { steps: (s) => order(s, 25000, TRADITIONAL) }),
};

export const OrderSubmittedRoth: Story = {
  name: "Order submitted, Roth IRA",
  ...opensOn([SUBMITTED, /^Early withdrawal penalty$/], { steps: (s) => order(s, 25000, ROTH) }),
};

export const History: Story = {
  name: "Transaction history, two transactions",
  ...opensOn([page("Transaction history"), /^2 transactions$/], {
    steps: (s) => {
      order(s);
      order(s, 10000, TRADITIONAL);
      s.openHistory();
    },
  }),
};

export const HistoryNone: Story = {
  name: "Transaction history, no transactions",
  ...opensOn([page("Transaction history"), /^No transactions yet$/], { steps: (s) => s.openHistory() }),
};

// The shell

export const Elsewhere: Story = {
  name: "Not in this example",
  ...opensOn([page("Not in this example"), ["button", "Back"]], { steps: (s) => s.openElsewhere() }),
};

export const HeaderMenu: Story = {
  name: "A header menu open",
  ...opensOn([/^Exchange funds$/], { press: "Transact" }),
};
