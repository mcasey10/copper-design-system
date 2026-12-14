// Data/Account group's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The accounts are the sample's three (definitions/words.ts,
// from definitions/sample.ts), each with its own funds as inactive Fund rows under a Fund table header, in the default
// slot; the traditional IRA's remaining RMD is a cu-badge in the badge slot. A list of accounts is the page's: the stories
// wrap the groups in a radiogroup named Accounts, read-only on the lot page, and give them one name.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import config from "../../../foundry.config.json";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { FUNDS, fundRow, type FundKey } from "../../../definitions/sample";
import { ACCOUNT_BADGE, ACCOUNT_WORDS, accountGroups } from "../../../definitions/words";
import { Badge } from "../badge/badge";
import { DetailsRow } from "../details-row/details-row";
import { FundRow } from "../fund-row/fund-row";
import { FundTableHeader } from "../fund-table-header/fund-table-header";
import { Radio } from "../radio/radio";
import { attrs } from "../stories/lots";
import { withContent } from "../stories/measure";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { AccountGroup } from "./account-group";

const NAME = "Data/Account group";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const ACCOUNTS = accountGroups();
type Key = (typeof ACCOUNTS)[number]["key"];
const account = (key: Key) => ACCOUNTS.find((a) => a.key === key)!;

/** An account's funds: the Fund table header, then each of its funds as an inactive Fund row (or only the first `n`). */
const funds = (key: Key, n?: number) =>
  `<thead><tr cu-fund-table-header></tr></thead>` +
  (Object.keys(FUNDS) as FundKey[])
    .filter((f) => FUNDS[f].account === key)
    .slice(0, n)
    .map((f) => {
      const r = fundRow(f);
      return `<tbody cu-fund-row mode="inactive" fundName="${r.fundName}" symbol="${r.symbol}" shares="${r.shares}" balance="${r.balance}"></tbody>`;
    })
    .join("");
/** An account's badge in the badge slot, if it has one. */
const badge = (key: Key) => {
  const b = account(key).badge;
  return b ? `<cu-badge badge tone="${ACCOUNT_BADGE.tone}" icon="${ACCOUNT_BADGE.icon}" label="${b}"></cu-badge>` : "";
};
/** An account's words, as attributes. */
const words = (key: Key) => {
  const a = account(key);
  return `accountName="${a.accountName}" accountNumber="${a.accountNumber}" allocation="${a.allocation}" balance="${a.balance}"`;
};
/** One group for `key`, with its badge and its funds; `more` adds attributes and bindings. */
const group = (key: Key, more = "") => `<cu-account-group data-key="${key}" name="accounts" ${words(key)} ${more}>${badge(key)}${funds(key)}</cu-account-group>`;

const meta: Meta<AccountGroup> = {
  title: "Components/Data/Account group",
  component: AccountGroup,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AccountGroup, Badge, DetailsRow, FundRow, FundTableHeader, Radio] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), selected: "true", expanded: "true", name: "accounts", selectedChange: fn(), expandedChange: fn() },
  render: (args) => ({
    props: args,
    template: `<div role="radiogroup" aria-label="Accounts"><cu-account-group ${argsToTemplate(args)}>${funds("taxable")}</cu-account-group></div>`,
  }),
};
export default meta;
type Story = StoryObj<AccountGroup>;

/** The taxable account, selected and open: its four funds under the Fund table header. */
export const Default: Story = {};

/**
 * On a sale page: the three accounts, no chevrons (only the selected account's funds show). Selecting an account (its
 * radio, or anywhere on its band) opens it and closes the one selected before.
 */
export const SalePage: Story = {
  name: "On a sale page",
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { current: "taxable" },
    template:
      `<div role="radiogroup" aria-label="Accounts">` +
      ACCOUNTS.map((a) =>
        group(a.key, `[showChevron]="false" [selected]="current === '${a.key}' ? 'true' : 'false'" [expanded]="${a.key === "taxable" ? "'true'" : "'false'"}" (selectedChange)="current = '${a.key}'"`)
      ).join("") +
      `</div>`,
  }),
};

/** On the lot page: read only, the radios pictures, the chevrons opening a preview of each account's funds. */
export const ReadOnly: Story = {
  name: "Read only, on the lot page",
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts" aria-readonly="true">` +
      ACCOUNTS.map((a) => group(a.key, `readOnly="true" selected="${a.key === "taxable"}" expanded="${a.key === "taxable"}"`)).join("") +
      `</div>`,
  }),
};

/**
 * The Figma library's example: the traditional IRA selected, on a sale page (no chevron, closed), with its remaining RMD
 * in the badge. Its band shows every part the documentation's notes point at: the radio, the masked number, the badge,
 * the mix and the balance.
 */
export const TraditionalIraSelected: Story = {
  name: "Traditional IRA, selected",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts">` +
      group("traditional IRA", `[showChevron]="false" selected="true" expanded="false"`) +
      `</div>`,
  }),
  // Selected and closed, no chevron, the badge's words shown; the radio named for the account.
  play: async ({ canvas, canvasElement }) => {
    const ira = account("traditional IRA");
    await expect(canvas.getByRole("radio", { name: new RegExp(`^${ira.accountName},`) })).toBeChecked();
    await expect(canvas.queryByRole("button", { name: `${ACCOUNT_WORDS.fundsIn} ${ira.accountName}` })).toBeNull();
    await expect((canvasElement.querySelector(".cu-account-group__funds") as HTMLElement).hidden).toBe(true);
    await expect(canvasElement.querySelector("cu-badge")?.textContent?.trim()).toBe(ira.badge);
  },
};

/** The sample sale's rows (as the Fund row's stories): the growth fund automated, the bond fund active, the international fund inactive. */
const EVERY_MODE = [
  { mode: "automated", row: fundRow("growth", "automated"), details: "Sells the short-term lot with the lowest gain to keep this year's tax low." },
  { mode: "active", row: fundRow("bond", "automated"), details: "Sells the long-term lot with the largest loss." },
  { mode: "inactive", row: fundRow("international"), details: "" },
] as const;

/** The taxable account's funds in every mode: the Fund table header, then an automated, an active and an inactive row. */
const everyModeFunds = () =>
  `<thead><tr cu-fund-table-header></tr></thead>` +
  EVERY_MODE.map(
    ({ mode, row, details }) =>
      `<tbody cu-fund-row mode="${mode}" ${attrs(row)}>${details ? `<tr cu-details-row details [columns]="10" detailsText="${details}"></tr>` : ""}</tbody>`
  ).join("");

/**
 * The taxable account open, its funds in every mode: an automated, an active and an inactive Fund row, so every column of
 * a fund shows inside a group. A screen opens with its funds inactive (the default content, as the other stories show);
 * this is the same account once a sale is under way.
 */
export const EveryFundMode: Story = {
  name: "Open, with a fund in each mode",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts">` +
      `<cu-account-group data-key="taxable" name="accounts" ${words("taxable")} selected="true" expanded="true">${everyModeFunds()}</cu-account-group>` +
      `</div>`,
  }),
  // The open group holds the header, then one row of each mode, in that order.
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector(".cu-account-group__funds") as HTMLElement;
    await expect(panel.hidden).toBe(false);
    await expect(panel.querySelectorAll(":scope > table > thead > tr[cu-fund-table-header]").length).toBe(1);
    const modes = [...panel.querySelectorAll(":scope > table > tbody[cu-fund-row]")].map((b) => b.getAttribute("mode"));
    await expect(modes).toEqual(EVERY_MODE.map((m) => m.mode));
  },
};

/** Narrow (320): the badge and the mix on a second line, the balance and the chevron on the first; the funds scroll. */
export const Narrow: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div class="cu-story-narrow" role="radiogroup" aria-label="Accounts">` +
      group("traditional IRA", `selected="true" expanded="true"`) +
      group("taxable") +
      `</div>`,
  }),
};

/** Every variant, one per row (each as wide as a fund list), the open ones with the taxable account's first two funds. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "State"),
        selector: "cu-account-group",
        className: "cu-variants cu-variants--stacked",
        captionClass: "cu-text-caption",
      }),
      "cu-account-group",
      funds("taxable", 2)
    ),
};

/**
 * The radio is named by the account and "ending in" its number's digits, and described by the badge, the mix and the
 * balance; the number on screen is hidden from screen readers. The chevron is a button named "Funds in" and the account,
 * controlling the funds, a named group holding the table of rows placed in the default slot, hidden while closed.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts">` +
      group("taxable", `selected="true" expanded="true"`) +
      group("traditional IRA") +
      `</div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const ira = account("traditional IRA");
    const radio = canvas.getByRole("radio", { name: `${ira.accountName}, ${ACCOUNT_WORDS.endingIn} 2973` });
    await expect(radio.tagName).toBe("INPUT");
    await expect(radio.getAttribute("name")).toBe("accounts");
    const described = (radio.getAttribute("aria-describedby") ?? "").split(" ").map((id) => canvasElement.querySelector(`#${id}`)?.textContent?.trim());
    await expect(described).toEqual([ira.badge, ira.allocation, ira.balance]);
    const host = canvasElement.querySelector('cu-account-group[data-key="traditional IRA"]') as HTMLElement;
    await expect(host.querySelector(".cu-account-group__number")?.getAttribute("aria-hidden")).toBe("true");
    const chevron = canvas.getByRole("button", { name: `${ACCOUNT_WORDS.fundsIn} ${ira.accountName}` });
    await expect(chevron.getAttribute("aria-expanded")).toBe("false");
    const panel = canvasElement.querySelector(`#${chevron.getAttribute("aria-controls")}`) as HTMLElement;
    await expect(panel.hidden).toBe(true);
    await expect(panel.getAttribute("role")).toBe("group");
    await expect(panel.getAttribute("aria-label")).toBe(`${ACCOUNT_WORDS.fundsIn} ${ira.accountName}`);
    await expect(panel.querySelectorAll(":scope > table > thead > tr, :scope > table > tbody").length).toBe(1 + 2);
    const open = canvasElement.querySelector('cu-account-group[data-key="taxable"] .cu-account-group__funds') as HTMLElement;
    await expect(open.hidden).toBe(false);
    await expect(open.querySelectorAll(":scope > table > tbody").length).toBe(4);
  },
};

/**
 * Selecting: a click on a band (its name) selects the account and opens it, and the one selected before closes; the
 * chevron opens and closes an account without selecting it; the arrow keys move the selection, as in any radio group.
 */
export const Select: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { current: "taxable" },
    template:
      `<div role="radiogroup" aria-label="Accounts">` +
      ACCOUNTS.map((a) =>
        group(a.key, `[selected]="current === '${a.key}' ? 'true' : 'false'" [expanded]="${a.key === "taxable" ? "'true'" : "'false'"}" (selectedChange)="current = '${a.key}'"`)
      ).join("") +
      `</div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const radio = (key: Key) => canvas.getByRole("radio", { name: new RegExp(`^${account(key).accountName},`) });
    const panel = (key: Key) => canvasElement.querySelector(`cu-account-group[data-key="${key}"] .cu-account-group__funds`) as HTMLElement;
    await expect(radio("taxable")).toBeChecked();
    await expect(panel("taxable").hidden).toBe(false);
    // A click on the Roth IRA's name selects it and opens it; the taxable account closes.
    await userEvent.click(canvas.getByText(account("Roth IRA").accountName));
    await expect(radio("Roth IRA")).toBeChecked();
    await expect(radio("taxable")).not.toBeChecked();
    await expect(panel("Roth IRA").hidden).toBe(false);
    await expect(panel("taxable").hidden).toBe(true);
    // The traditional IRA's chevron opens it without selecting it, and closes it again.
    const chevron = canvas.getByRole("button", { name: `${ACCOUNT_WORDS.fundsIn} ${account("traditional IRA").accountName}` });
    await userEvent.click(chevron);
    await expect(chevron.getAttribute("aria-expanded")).toBe("true");
    await expect(panel("traditional IRA").hidden).toBe(false);
    await expect(radio("Roth IRA")).toBeChecked();
    await userEvent.click(chevron);
    await expect(panel("traditional IRA").hidden).toBe(true);
    // The arrow keys: from the Roth IRA, up to the traditional IRA, which opens; the Roth IRA closes.
    radio("Roth IRA").focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(radio("traditional IRA")).toBeChecked();
    await expect(radio("traditional IRA")).toHaveFocus();
    await expect(panel("traditional IRA").hidden).toBe(false);
    await expect(panel("Roth IRA").hidden).toBe(true);
    // A click on the selected account's band changes nothing.
    await userEvent.click(canvas.getByText(account("traditional IRA").allocation));
    await expect(radio("traditional IRA")).toBeChecked();
    await expect(panel("traditional IRA").hidden).toBe(false);
  },
};

/** Each change is reported: selecting reports selected (true) and expanded (true); the chevron reports expanded only. */
export const Events: Story = {
  tags: ["play-fn"],
  args: { selected: "false", expanded: "false" },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await userEvent.click(canvasElement.querySelector(".cu-account-group__balance") as HTMLElement);
    await expect(args.selectedChange).toHaveBeenCalledTimes(1);
    await expect(args.selectedChange).toHaveBeenLastCalledWith("true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    await userEvent.click(canvas.getByRole("button", { name: `${ACCOUNT_WORDS.fundsIn} ${account("taxable").accountName}` }));
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
    await expect(args.selectedChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * Read only: the radiogroup is marked read-only; each circle is a picture with role radio (checked or not), not an input,
 * and not in the Tab order; a click on a band changes nothing; the chevrons still open and close.
 */
export const ReadOnlyBehavior: Story = {
  name: "Read only, behavior",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts" aria-readonly="true">` +
      ACCOUNTS.map((a) => group(a.key, `readOnly="true" selected="${a.key === "taxable"}" expanded="${a.key === "taxable"}"`)).join("") +
      `</div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Accounts" }).getAttribute("aria-readonly")).toBe("true");
    await expect(canvasElement.querySelectorAll("input").length).toBe(0);
    const radios = canvas.getAllByRole("radio");
    await expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
    await expect(radios.every((r) => r.tabIndex < 0)).toBe(true);
    // The band takes no pointer (only its chevron does): a click on its name, sent to the name itself, changes nothing.
    await expect(getComputedStyle(canvasElement.querySelector(".cu-account-group__band") as HTMLElement).pointerEvents).toBe("none");
    (canvas.getByText(account("Roth IRA").accountName) as HTMLElement).click();
    await expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
    const chevron = canvas.getByRole("button", { name: `${ACCOUNT_WORDS.fundsIn} ${account("Roth IRA").accountName}` });
    await userEvent.click(chevron);
    await expect(chevron.getAttribute("aria-expanded")).toBe("true");
    await expect((canvasElement.querySelector('cu-account-group[data-key="Roth IRA"] .cu-account-group__funds') as HTMLElement).hidden).toBe(false);
    await expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
    // Tab never stops on a radio: the first stop is the first chevron, and none of the next ones is a radio.
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(document.activeElement?.classList.contains("cu-account-group__chevron")).toBe(true);
    for (let i = 0; i < 12; i++) {
      await userEvent.tab();
      await expect(document.activeElement?.getAttribute("role")).not.toBe("radio");
    }
  },
};

/**
 * In both densities. At 1408 (a 1440 frame's canvas): the band one line, row/height tall (64, 48) with row/details-padding-x at its sides (16,
 * 12); a stack's second group moves up by its edge (1). At 320: the band two lines, the badge and the mix under the name
 * and the balance on the first line; the funds scroll sideways.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (d) =>
          `<div class="${d} cu-story-stack cu-story-layout">` +
          `<div class="cu-story-canvas-1440" role="radiogroup" aria-label="Accounts, wide">${group("taxable", `data-case="wide" selected="true" expanded="true"`)}${group("traditional IRA", `data-case="second"`)}</div>` +
          `<div class="cu-story-narrow" role="radiogroup" aria-label="Accounts, narrow">${group("traditional IRA", `data-case="narrow" selected="true" expanded="true"`)}</div>` +
          `</div>`
      )
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    const box = (e: Element) => e.getBoundingClientRect();
    for (const block of [...canvasElement.querySelectorAll(".cu-story-layout")] as HTMLElement[]) {
      const compact = block.classList.contains("cu-density-compact");
      const part = (c: string, sel: string) => block.querySelector(`cu-account-group[data-case="${c}"] ${sel}`) as HTMLElement;
      const band = part("wide", ".cu-account-group__band");
      await expect(box(band).height).toBe(compact ? 48 : 64);
      await expect(getComputedStyle(band).paddingLeft).toBe(compact ? "12px" : "16px");
      const tops = [".cu-account-group__name", ".cu-account-group__allocation", ".cu-account-group__balance", ".cu-account-group__chevron"].map((s) => {
        const r = box(part("wide", s));
        return Math.round((r.top + r.bottom) / 2);
      });
      await expect(new Set(tops).size).toBe(1);
      const first = block.querySelector('cu-account-group[data-case="wide"]') as HTMLElement;
      const second = block.querySelector('cu-account-group[data-case="second"]') as HTMLElement;
      await expect(box(second).top).toBe(box(first).bottom - 1);
      const name = box(part("narrow", ".cu-account-group__name"));
      const balance = box(part("narrow", ".cu-account-group__balance"));
      const badgeBox = box(part("narrow", ".cu-account-group__badge"));
      const mix = box(part("narrow", ".cu-account-group__allocation"));
      await expect(Math.abs((balance.top + balance.bottom) / 2 - (name.top + name.bottom) / 2)).toBeLessThanOrEqual(0.5);
      await expect(badgeBox.top).toBeGreaterThan(name.bottom);
      await expect(mix.top).toBeGreaterThanOrEqual(badgeBox.top);
      await expect(Math.abs(badgeBox.left - name.left)).toBeLessThanOrEqual(0.5);
      const narrowFunds = part("narrow", ".cu-account-group__funds");
      await expect(narrowFunds.scrollWidth).toBeGreaterThan(narrowFunds.clientWidth);
      const host = block.querySelector('cu-account-group[data-case="narrow"]') as HTMLElement;
      await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
    }
  },
};

/**
 * Hover's rules, read from the page's styles (a play function can't move the real pointer, and :hover answers only to
 * it; the pseudo-states addon forces it only after a story's test has run): on a band that selects, but not on its
 * chevron, the circle tints (surface/hover inside; selected, an accent/hover ring and dot); the chevron's area takes
 * surface/pressed under the pointer; a read-only band takes the pointer only on its chevron, so its hover is the
 * chevron's. "All variants" shows each one forced.
 */
export const HoverRules: Story = {
  name: "Hover rules",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div role="radiogroup" aria-label="Accounts">${group("taxable", `data-case="selectable"`)}</div>` +
      `<div role="radiogroup" aria-label="Accounts, read only" aria-readonly="true">${group("traditional IRA", `data-case="read-only" readOnly="true"`)}</div>`,
  }),
  play: async ({ canvasElement }) => {
    const rules: CSSStyleRule[] = [];
    for (const sheet of [...document.styleSheets]) {
      try {
        for (const rule of [...sheet.cssRules]) if (rule instanceof CSSStyleRule && rule.selectorText.includes("cu-account-group__")) rules.push(rule);
      } catch {
        // A sheet from another origin can't be read; the component's styles are the page's own.
      }
    }
    /** The value `property` takes in the rules whose selector has every part, in order (attributes Angular adds aside). */
    const valueFor = (parts: string[], property: string) =>
      rules
        .filter((r) => {
          const sel = r.selectorText.replace(/\[_ng[a-z]+-[^\]]+\]/g, "");
          let at = 0;
          return parts.every((p) => {
            const i = sel.indexOf(p, at);
            if (i < 0) return false;
            at = i + p.length;
            return true;
          });
        })
        .map((r) => r.style.getPropertyValue(property).trim());
    const band = ".cu-account-group__band:not(.cu-account-group__band--read-only):hover:not(:has(.cu-account-group__chevron:hover))";
    await expect(valueFor([band, " .cu-account-group__input"], "background")).toContain("var(--cu-color-surface-hover)");
    await expect(valueFor([band, " .cu-account-group__input:checked"], "border-color")).toContain("var(--cu-color-accent-hover)");
    await expect(valueFor([band, " .cu-account-group__input:checked + .cu-account-group__dot"], "background")).toContain("var(--cu-color-accent-hover)");
    await expect(valueFor([".cu-account-group__chevron:hover"], "background")).toContain("var(--cu-color-surface-pressed)");
    await expect(valueFor([".cu-account-group__band--read-only:hover .cu-account-group__chevron"], "background")).toContain("var(--cu-color-surface-pressed)");
    const part = (c: string, sel: string) => canvasElement.querySelector(`cu-account-group[data-case="${c}"] ${sel}`) as HTMLElement;
    await expect(getComputedStyle(part("selectable", ".cu-account-group__band")).pointerEvents).toBe("auto");
    await expect(getComputedStyle(part("read-only", ".cu-account-group__band")).pointerEvents).toBe("none");
    await expect(getComputedStyle(part("read-only", ".cu-account-group__chevron")).pointerEvents).toBe("auto");
  },
};

/** The themes' data-theme values, from foundry.config.json: Patina, then Reference. */
const THEMES = Object.values(config.css.groups.color.modes).map((m) => m.attribute.value);

/**
 * The band's circle is drawn in the group, not a nested cu-radio (its hover follows the whole band, and read only needs a
 * picture), so this test holds it to Copper's Radio, side by side, in both themes and both densities: the circle's size;
 * its ring's size, width, style, color and roundness; its fill; the dot's size, place, roundness and color; unchecked and
 * checked; at rest, under the pointer, and with keyboard focus (the focus ring's style, width, color and offset). Hover
 * and focus are forced as the pseudo-states addon forces them: each :hover and :focus-visible rule of the two components
 * is copied, right after itself, with a class in place of the pseudo-class. A read-only band's picture is the Radio at
 * rest, under the pointer too. A change to the Radio that the band doesn't follow fails here.
 */
export const RadioLook: Story = {
  name: "Radio look",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: ["default", "compact"]
      .map((d) => {
        const groupFor = (key: Key, more: string) => `<cu-account-group ${words(key)} [showChevron]="false" ${more}></cu-account-group>`;
        return (
          `<div class="${d === "compact" ? "cu-density-compact " : ""}cu-story-stack" data-density="${d}">` +
          `<div class="cu-story-row" role="radiogroup" aria-label="Radios, ${d}">` +
          `<cu-radio data-case="radio-false" name="look-radio-${d}" label="Unchecked"></cu-radio>` +
          `<cu-radio data-case="radio-true" name="look-radio-${d}" label="Checked" checked="true"></cu-radio></div>` +
          `<div role="radiogroup" aria-label="Accounts, ${d}">` +
          groupFor("taxable", `data-case="group-false" name="look-group-${d}"`) +
          groupFor("Roth IRA", `data-case="group-true" name="look-group-${d}" selected="true"`) +
          `</div>` +
          `<div role="radiogroup" aria-label="Accounts, read only, ${d}" aria-readonly="true">` +
          groupFor("taxable", `data-case="read-only-false" readOnly="true"`) +
          groupFor("Roth IRA", `data-case="read-only-true" readOnly="true" selected="true"`) +
          `</div></div>`
        );
      })
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    // Hover and focus forced: each rule of the two components with :hover or :focus-visible copied right after itself.
    const added: { list: CSSStyleSheet | CSSGroupingRule; rule: CSSRule }[] = [];
    const force = (list: CSSStyleSheet | CSSGroupingRule) => {
      for (let i = list.cssRules.length - 1; i >= 0; i--) {
        const rule = list.cssRules[i];
        if (rule instanceof CSSGroupingRule) force(rule);
        else if (rule instanceof CSSStyleRule && /\.cu-radio|\.cu-account-group__/.test(rule.selectorText) && /:hover|:focus-visible/.test(rule.selectorText)) {
          const selector = rule.selectorText.replace(/:hover/g, ".cu-look-hover").replace(/:focus-visible/g, ".cu-look-focus");
          list.insertRule(`${selector} { ${rule.style.cssText} }`, i + 1);
          added.push({ list, rule: list.cssRules[i + 1] });
        }
      }
    };
    for (const sheet of [...document.styleSheets]) {
      try {
        force(sheet);
      } catch {
        // A sheet from another origin can't be read; the components' styles are the page's own.
      }
    }
    const root = document.documentElement;
    const themeBefore = root.getAttribute("data-theme");
    type Look = Record<string, string>;
    /** What a circle draws: its size, its ring and fill, its focus ring when focused, and its dot. */
    const look = (circle: HTMLElement, focused: boolean): Look => {
      const input = circle.querySelector(":scope > [class*='__input']") as HTMLElement;
      const dot = circle.querySelector(":scope > [class*='__dot']") as HTMLElement | null;
      const c = circle.getBoundingClientRect();
      const r = input.getBoundingClientRect();
      const s = getComputedStyle(input);
      const sides = (p: (side: string) => string) => ["Top", "Right", "Bottom", "Left"].map(p).join(" ");
      const out: Look = {
        circle: `${c.width} × ${c.height}`,
        ring: `${r.width} × ${r.height} at ${r.left - c.left}, ${r.top - c.top}`,
        ringWidth: sides((side) => s.getPropertyValue(`border-${side.toLowerCase()}-width`)),
        ringStyle: sides((side) => s.getPropertyValue(`border-${side.toLowerCase()}-style`)),
        ringColor: sides((side) => s.getPropertyValue(`border-${side.toLowerCase()}-color`)),
        round: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].join(" "),
        fill: s.backgroundColor,
        focusRing: focused ? `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}` : s.outlineStyle,
      };
      if (dot) {
        const d = dot.getBoundingClientRect();
        const ds = getComputedStyle(dot);
        out["dot"] = `${d.width} × ${d.height} at ${d.left - c.left}, ${d.top - c.top}, ${ds.borderRadius}, ${ds.backgroundColor}`;
      } else out["dot"] = "none";
      return out;
    };
    try {
      const radio: Record<string, Look> = {};
      const group: Record<string, Look> = {};
      for (const theme of THEMES) {
        root.setAttribute("data-theme", theme);
        for (const block of [...canvasElement.querySelectorAll("[data-density]")] as HTMLElement[]) {
          for (const checked of ["false", "true"]) {
            const at = (c: string) => block.querySelector(`[data-case="${c}-${checked}"]`) as HTMLElement;
            const circle = (c: string) => at(c).querySelector("[class*='__circle']") as HTMLElement;
            const hoverTarget = (c: string) => at(c).querySelector(".cu-radio, .cu-account-group__band") as HTMLElement;
            const key = `${theme} · ${block.dataset["density"]} · ${checked === "true" ? "checked" : "unchecked"}`;
            for (const state of ["at rest", "under the pointer", "focused"]) {
              const set = (on: boolean) => {
                for (const c of ["radio", "group"]) {
                  if (state === "under the pointer") hoverTarget(c).classList.toggle("cu-look-hover", on);
                  if (state === "focused") circle(c).querySelector("[class*='__input']")!.classList.toggle("cu-look-focus", on);
                }
                if (state === "under the pointer") hoverTarget("read-only").classList.toggle("cu-look-hover", on);
              };
              set(true);
              radio[`${key} · ${state}`] = look(circle("radio"), state === "focused");
              group[`${key} · ${state}`] = look(circle("group"), state === "focused");
              if (state !== "focused") group[`${key} · read only, ${state}`] = look(circle("read-only"), false);
              set(false);
            }
            radio[`${key} · read only, at rest`] = radio[`${key} · at rest`];
            radio[`${key} · read only, under the pointer`] = radio[`${key} · at rest`];
          }
        }
      }
      // The forcing took hold (the Radio's hover tints, its focus ring shows) and the themes differ, so the match means something.
      const [first, second] = THEMES;
      for (const theme of THEMES) {
        await expect(radio[`${theme} · default · unchecked · under the pointer`]["fill"]).not.toBe(radio[`${theme} · default · unchecked · at rest`]["fill"]);
        await expect(radio[`${theme} · default · checked · focused`]["focusRing"]).toMatch(/^solid 2px /);
      }
      await expect(radio[`${first} · default · checked · at rest`]["ringColor"]).not.toBe(radio[`${second} · default · checked · at rest`]["ringColor"]);
      await expect(Object.keys(group).length).toBe(THEMES.length * 2 * 2 * 5);
      await expect(Object.keys(group).sort()).toEqual(Object.keys(radio).sort());
      // Every difference named: the case, the part, the band's value and the Radio's.
      const differences = Object.keys(radio).flatMap((k) =>
        Object.keys(radio[k]).filter((p) => group[k][p] !== radio[k][p]).map((p) => `${k}: ${p} ${group[k][p]} (the Radio's ${radio[k][p]})`)
      );
      await expect(differences.length, `${differences.length} differences, the first: ${differences.slice(0, 3).join("; ")}`).toBe(0);
    } finally {
      if (themeBefore === null) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", themeBefore);
      for (const { list, rule } of added) {
        const i = [...list.cssRules].indexOf(rule);
        if (i >= 0) list.deleteRule(i);
      }
    }
  },
};
