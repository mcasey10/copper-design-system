import type { Account, AccountType } from '../engine/types';
import type { CostBasisMethod } from '../engine/types';
import type { MixChange } from '../engine/target';
import { accountTypeLabel, formatCurrency } from '../engine/format';

/** How the engine's figures are written on the screens. Nothing here works a figure out. */

export const DASH = '—';

export const money = formatCurrency;

/** A gain, a loss or a change, with its sign: "+$1,322.31", "−$1,052.12", "$0.00". */
export function signedMoney(n: number): string {
  if (Math.abs(n) < 0.005) return money(0);
  return (n > 0 ? '+' : '−') + money(Math.abs(n));
}

/** Shares, always with three decimals: "1,597.000". */
export function shares3(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

/** A date as the data file writes it, YYYY-MM-DD, as the screens show it: MM/DD/YYYY. */
export function usDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${m}/${d}/${y}`;
}

export function signedPoints(n: number): string {
  const shown = Math.abs(n).toFixed(1);
  if (Number(shown) === 0) return '0.0%';
  return `${n > 0 ? '+' : '−'}${shown}%`;
}

export const percent1 = (n: number) => `${n.toFixed(1)}%`;
export const percent2 = (n: number) => `${n.toFixed(2)}%`;
export const wholeRate = (rate: number) => `${Math.round(rate * 100)}%`;
export const ratesText = (r: { st_rate: number; lt_rate: number }) => `${wholeRate(r.st_rate)} ST / ${wholeRate(r.lt_rate)} LT`;

/** A change that shows as 0.0% is neither toward the target nor away from it. */
export function shownDirection(change: MixChange): 'toward' | 'away' | 'neutral' {
  return Number(Math.abs(change.change).toFixed(1)) === 0 ? 'neutral' : change.direction;
}

/** A fund's gain or loss with its term: "+$1,322.31 ST". */
export function gainWithTerm(st: number, lt: number): string {
  const parts: string[] = [];
  if (Math.abs(st) >= 0.005) parts.push(`${signedMoney(st)} ST`);
  if (Math.abs(lt) >= 0.005) parts.push(`${signedMoney(lt)} LT`);
  return parts.length ? parts.join(', ') : money(0);
}

/** The whole text as a number, or null when it isn't an amount. */
export function parseAmount(text: string): number | null {
  const raw = text.replace(/[\s$,%]/g, '');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(raw)) return null;
  return Number(raw);
}

export const accountName = (a: Account) => `${accountTypeLabel(a.account_type)} ${a.masked_number}`;

/** An account inside a sentence, after "the". */
export function accountInSentence(type: AccountType): string {
  return type === 'taxable_brokerage' ? 'taxable brokerage account' : type === 'traditional_IRA' ? 'traditional IRA' : 'Roth IRA';
}

export const SETTLEMENT = '1–2 business days';

export const METHODS: { id: CostBasisMethod; name: string; text: string }[] = [
  {
    id: 'MinTax',
    name: 'Minimum tax (MinTax)',
    text: 'Aims to reduce the tax rate applied—not the total tax owed—by prioritizing the sale of shares in order of potential tax rate favorability: short-term losses, long-term losses, long-term gains, and short-term gains.',
  },
  {
    id: 'HIFO',
    name: 'Highest in, first out (HIFO)',
    text: "The shares you bought at the highest price will be the first shares we sell, regardless of how long you've held the security.",
  },
  { id: 'FIFO', name: 'First in, first out (FIFO)', text: 'Shares with the oldest acquisition date are sold first.' },
  { id: 'SpecID', name: 'Specific identification (Spec ID)', text: 'You select the shares (or lots) to sell.' },
  {
    id: 'AvgCost',
    name: 'Average cost (Avg Cost)',
    text: 'Calculates cost basis using an average cost for each share you own so that all shares of a security have the same cost basis.',
  },
];

/** {date} is the sample's own date, as usDate() writes it. Said in Demo settings and in its tip. */
export const DEMO_DATE = 'The demo is set on {date}; prices, holding periods and orders all assume that date.';

export const TIPS = {
  nav: 'Only Sell & Rebalance is built in this example.',
  demo: `Demo settings isn't part of the product. It changes the look, clears the coach marks, or resets the demo to how it started. ${DEMO_DATE}`,
  appearance: 'See the same screens in another theme or density. No figure changes.',
  modes:
    'Automated mode recommends which funds to sell and how much, keeping your estimated tax low while moving your mix toward its target. Manual mode lets you choose the funds, the cost basis method and the lots yourself.',
  priority: 'Tax-first keeps your estimated tax as low as it can. Balance-first moves your mix closer to its target first.',
  bracket:
    "We're using a mid-range tax rate as a starting point. If you know your bracket, you can select it below for a more accurate estimate.",
  ytd: "This shows capital gains you've already realized this year. Selling more shares adds to this total.",
  scenarios:
    'Scenario Analysis shows the full tax impact and asset mix effect of your current selection, and lets you compare up to 3 different scenarios side by side before committing to a transaction.',
  tax: "This figure updates as you adjust your sell amounts. It reflects your estimated capital gains tax on the shares you've selected, at your current rate assumption.",
  method:
    'The cost basis method determines which purchase lots are used to calculate your gain or loss when selling shares, directly affecting estimated taxes. MinTax selects lots that minimize tax impact. FIFO sells oldest lots first. Spec ID lets you choose specific lots manually.',
  impact:
    'This fund makes up more of your portfolio than your target. Selling from it would bring your allocation closer to balance.',
  loss: 'This lot is worth less than you paid for it. Selling it realizes a loss that can offset gains elsewhere in your portfolio, potentially reducing your tax bill.',
  lots: "Lot details shows the purchase history for a fund, grouped by long-term and short-term holdings. Each lot's gain or loss is based on the difference between its original cost and the current share price. Lot quantities can only be adjusted when Spec ID (Specific Identification) is selected as the cost basis method.",
  waiting:
    'This lot will qualify for the lower long-term capital gains rate in {days} days. Selling it now costs more in estimated tax than waiting.',
  history: 'Shows every transaction so far. Reset demo, in Demo settings, clears them.',
} as const;

export type TipId = keyof typeof TIPS;

/** What each beacon is called, for a screen reader. */
export const TIP_LABELS: Record<TipId, string> = {
  nav: 'Tip: Sell & Rebalance',
  demo: 'Tip: Demo settings',
  appearance: 'Tip: Appearance',
  modes: 'Tip: Automated and Manual modes',
  priority: 'Tip: Optimization priority',
  bracket: 'Tip: tax rate',
  ytd: 'Tip: YTD realized',
  scenarios: 'Tip: Scenario Analysis',
  tax: 'Tip: estimated tax',
  method: 'Tip: Cost basis method',
  impact: 'Tip: Impact',
  loss: 'Tip: selling at a loss',
  lots: 'Tip: Lot details',
  waiting: 'Tip: a lot worth waiting for',
  history: 'Tip: View transaction history',
};
