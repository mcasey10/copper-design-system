// Examples › Vantage › App: the example product's whole app in one story, which the website's Live example shows, then the
// review's tests. How a story mounts the app is in src/stories/vantage.ts; each screen and each dialog has a story of its
// own in screens.stories.ts and dialogs.stories.ts. In the first story the app keeps its portfolio, transactions and
// choices in the browser (localStorage), as anywhere; Reset demo, in Demo settings, clears them. The others keep nothing.
import type { Meta } from "@storybook/angular";
import { expect, waitFor, within } from "storybook/test";
import { asFirstVisit, vantageMeta, type VantageStory as Story } from "../../stories/vantage";
import { money, usDate } from "./app/words";
import file from "./data/vantage-2026-04.json";
import { buildPortfolio } from "./engine/portfolio";
import { VantageExample } from "./mount";

const meta: Meta<VantageExample> = { ...vantageMeta, title: "Examples/Vantage/App" };
export default meta;

/** The whole app, from Entry. Laid out for a window 1440 wide: below that it scrolls sideways. */
export const Vantage: Story = { name: "The whole app" };

// The stories below are the review's tests, one for each thing it changed in how the app behaves.
type Play = Parameters<NonNullable<Story["play"]>>[0];

/** Presses a button once it can be pressed. */
async function press({ canvas, userEvent }: Play, name: string): Promise<void> {
  const button = await canvas.findByRole("button", { name });
  await waitFor(() => expect(button).toBeEnabled());
  await userEvent.click(button);
}

/** Entry: an amount, and its recommendation. */
async function recommend(play: Play, amount: string): Promise<void> {
  await play.userEvent.type(play.canvas.getByRole("textbox", { name: "How much would you like to sell?" }), amount);
  await press(play, "Get recommendation");
  await play.canvas.findByRole("button", { name: "Review order" });
}

/** Automated or Manual, as the page's control chooses it. */
const choose = ({ canvas, userEvent }: Play, mode: "Automated" | "Manual") => userEvent.click(canvas.getByRole("radio", { name: mode }));

/** What a screen reader is told once the typing has stopped. */
const announced = ({ canvas }: Play, words: RegExp) => canvas.findByText(words, {}, { timeout: 3000 });

/**
 * Get recommendation and Recalculate, pressed or by Enter, leave the focus on the amount, and the new figures are
 * announced without moving it.
 */
export const FocusStaysOnTheAmount: Story = {
  name: "Focus stays on the amount",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, userEvent } = play;
    await recommend(play, "25000");
    const amount = canvas.getByRole("textbox", { name: "Total sell amount" });
    await waitFor(() => expect(amount).toHaveFocus());
    await userEvent.clear(amount);
    await userEvent.type(amount, "30000");
    await press(play, "Recalculate");
    await waitFor(() => expect(amount).toHaveFocus());
    await announced(play, /^Sale total \$30,000\.00\./);
    await expect(amount).toHaveFocus();
    await userEvent.clear(amount);
    await userEvent.type(amount, "31000{Enter}");
    await announced(play, /^Sale total \$31,000\.00\./);
    await expect(amount).toHaveFocus();
  },
};

/**
 * A fund's sentence says what is sold of it and the gain or loss, in Automated and in Manual; only the sentence for the
 * whole sale, on Review order, ends with the sale's tax.
 */
export const FundSentence: Story = {
  name: "A fund's sentence",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas } = play;
    const tax = /Estimated net tax across this transaction/;
    await recommend(play, "25000");
    for (const mode of ["Automated", "Manual"] as const) {
      if (mode === "Manual") await choose(play, mode);
      const sentences = await canvas.findAllByText(/^Selling \$/);
      await expect(sentences.length).toBe(2);
      for (const sentence of sentences) await expect(sentence).not.toHaveTextContent(tax);
    }
    await press(play, "Review order");
    await expect(await canvas.findByText(/^Selling \$/)).toHaveTextContent(tax);
  },
};

/**
 * The Wait & save badge and the lot's notice show only while the sale takes shares from a lot the data file marks as
 * worth waiting for: not for the first sale's lots, and with the saving on those shares once the marked lot is chosen.
 */
export const WaitAndSave: Story = {
  name: "Wait and save",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, userEvent } = play;
    const shown = () => [canvas.queryByText(/^Wait & save \$/), canvas.queryByText(/^Your estimated tax goes down/)].map((e) => e?.textContent?.trim() ?? null);
    const marked = buildPortfolio(file).accounts[0].holdings[0].lots.find((l) => l.wait_and_save_flag)!;
    const saving = money(marked.wait_and_save_detail!.estimated_tax_savings_by_waiting);
    await recommend(play, "25000");
    await choose(play, "Manual");
    await userEvent.click((await canvas.findAllByRole("button", { name: /^Lot details/ }))[0]);
    await canvas.findByText(usDate(marked.acquisition_date));
    await expect(shown()).toEqual([null, null]);
    await userEvent.click(canvas.getAllByRole("button", { name: "Edit" })[0]);
    await userEvent.click(await canvas.findByRole("radio", { name: /^Specific identification/ }));
    await press(play, "Continue");
    const all = await waitFor(() => within(canvas.getByText(usDate(marked.acquisition_date)).closest("tr") as HTMLElement).getByRole("checkbox", { name: "All" }));
    await expect(shown()).toEqual([null, null]);
    await userEvent.click(all);
    await waitFor(() => expect(shown()).toEqual([
      `Wait & save ${saving}`,
      `Your estimated tax goes down by ${saving} if you wait until this lot becomes long-term, in ${marked.days_to_lt_conversion} days.`,
    ]));
    await userEvent.click(all);
    await waitFor(() => expect(shown()).toEqual([null, null]));
  },
};

/**
 * A fund's Wait & save badge doesn't wait for its lots to be opened: it shows on the closed row as soon as the sale takes
 * shares from a lot worth waiting for, with the amount the lot's notice gives once they are open. Automated has none.
 */
export const WaitAndSaveClosed: Story = {
  name: "Wait and save, lots closed",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, userEvent } = play;
    const badge = () => canvas.queryByText(/^Wait & save \$/)?.textContent?.trim() ?? null;
    const amountIn = (words: string | null) => words?.match(/\$[\d,.]+\d/)?.[0] ?? null;
    await recommend(play, "60000");
    await expect(badge()).toBeNull();
    await choose(play, "Manual");
    const amount = await canvas.findByRole("textbox", { name: "Sell amount, SGF01" });
    await userEvent.clear(amount);
    await userEvent.type(amount, "15000");
    await waitFor(() => expect(badge()).toBeNull());
    await userEvent.clear(amount);
    await userEvent.type(amount, "30000");
    const lots = canvas.getAllByRole("button", { name: /^Lot details/ })[0];
    await expect(lots).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(badge()).not.toBeNull());
    const closed = amountIn(badge());
    await userEvent.click(lots);
    const notice = await canvas.findByText(/^Your estimated tax goes down/);
    await expect([closed, amountIn(badge())]).toEqual([amountIn(notice.textContent), amountIn(notice.textContent)]);
    await userEvent.click(lots);
    await waitFor(() => expect(canvas.queryByText(/^Your estimated tax goes down/)).toBeNull());
    await expect(amountIn(badge())).toBe(closed);
  },
};

/**
 * The whole focus ring of a fund's sell amount shows, in both densities: it is clear of the Sell amount label over it, and
 * ends inside its own row, so no row drawn after it can cover it.
 */
export const FocusRing: Story = {
  name: "Focus ring of a sell amount",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  render: () => ({
    moduleMetadata: { imports: [VantageExample] },
    template: `<div data-density><vantage-example></vantage-example></div>`,
  }),
  play: async (play) => {
    const { canvas, canvasElement } = play;
    const density = canvasElement.querySelector("[data-density]") as HTMLElement;
    await recommend(play, "25000");
    await choose(play, "Manual");
    const overlaps: string[] = [];
    for (const [name, className, height] of [["Default", "", 64], ["Compact", "cu-density-compact", 48]] as const) {
      density.className = className;
      for (const fund of ["SGF01", "SBF02"]) {
        const amount = await canvas.findByRole("textbox", { name: `Sell amount, ${fund}` });
        amount.focus();
        const row = amount.closest("tr") as HTMLElement;
        const label = within(row).getByText("Sell amount", { selector: ".cu-text-eyebrow" });
        const [box, text, line] = [amount, label, row].map((e) => e.getBoundingClientRect());
        await expect(line.height).toBe(height);
        const style = getComputedStyle(amount);
        await expect([style.outlineStyle, style.outlineWidth]).toEqual(["solid", "2px"]);
        const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        if (text.bottom - (box.top - reach) > 0.5) overlaps.push(`${name}, ${fund}: over the label`);
        if (box.bottom + reach - line.bottom > 0.5) overlaps.push(`${name}, ${fund}: into the row below`);
      }
    }
    await expect(overlaps).toEqual([]);
  },
};

/**
 * Going back to Automated with changes made by hand asks first: Save as scenario, Discard and switch and Cancel, in one
 * row. Cancel keeps everything as it was; Discard and switch goes back to the recommendation.
 */
export const SwitchToAutomated: Story = {
  name: "Switch to Automated",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, userEvent } = play;
    await recommend(play, "25000");
    await choose(play, "Manual");
    const amount = await canvas.findByRole("textbox", { name: "Sell amount, SGF01" });
    await userEvent.clear(amount);
    await userEvent.type(amount, "12000");
    await choose(play, "Automated");
    const dialog = await canvas.findByRole("dialog", { name: "Switch to Automated mode?" });
    const buttons = [...dialog.querySelectorAll("cu-button")] as HTMLElement[];
    await expect(buttons.map((b) => b.textContent?.trim())).toEqual(["Save as scenario", "Discard and switch", "Cancel"]);
    await expect(new Set(buttons.map((b) => b.getBoundingClientRect().top)).size).toBe(1);
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Manual" })).toBeChecked());
    await expect(amount).toHaveValue("$12,000.00");
    await choose(play, "Automated");
    await press(play, "Discard and switch");
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Automated" })).toBeChecked());
    await expect(canvas.getByRole("textbox", { name: "Total sell amount" })).toHaveValue("$25,000.00");
  },
};

/**
 * A sale built by hand is still there after a look at "Not in this example", whichever way leads back: its Back link, the
 * Sell & Rebalance tab, or the same item in the Transact menu.
 */
export const ThereAndBack: Story = {
  name: "There and back",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, canvasElement, userEvent } = play;
    const link = (bar: string) => canvasElement.querySelector(`${bar} a[href="#sell"]`) as HTMLElement;
    const ways: [string, () => Promise<void>][] = [
      ["Back", () => press(play, "Back")],
      ["the tab", () => userEvent.click(link("cu-section-tabs"))],
      ["the menu", async () => {
        await press(play, "Transact");
        await userEvent.click(link("cu-app-header"));
      }],
    ];
    await recommend(play, "25000");
    await choose(play, "Manual");
    const amount = () => canvas.findByRole("textbox", { name: "Sell amount, SGF01" });
    await userEvent.clear(await amount());
    await userEvent.type(await amount(), "12000");
    for (const [way, back] of ways) {
      await userEvent.click(canvas.getByRole("link", { name: "Search" }));
      await canvas.findByRole("heading", { name: "Not in this example" });
      await back();
      await canvas.findByRole("heading", { name: "Sell & Rebalance" });
      await expect(`${way}: ${canvas.getByRole("radio", { name: "Manual" }).matches(":checked") ? "Manual" : "Automated"}`).toBe(`${way}: Manual`);
      await expect(await amount()).toHaveValue("$12,000.00");
    }
  },
};
