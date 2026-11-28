// Copper's sample portfolio: the fictional figures every story, Figma preview and registry example shows, kept in one
// place and computed from the lots, so every figure agrees with the lots behind it. Three accounts and seven funds
// (fictional names and symbols), each fund's lots with their acquisition date, shares and cost per share, one price per
// fund, the tax rates and the target allocation, all as of one pinned date (SAMPLE_AS_OF): a lot is long-term when
// held more than one year, so it turns long-term the day after its acquisition's anniversary.
// The figures the components show are computed here: a lot's value, cost, gain and the days until it turns long-term;
// a sale's gains, tax and impact on the portfolio's mix; the totals of the shares chosen. Amounts are kept unrounded
// until they're shown, then rounded to cents. scripts/check-sample-data.mjs checks every figure again, independently,
// and fails if a date, a day count, a tax or a total disagrees. Plain data and arithmetic: this file imports nothing.

/** The date every sample figure is computed as of: prices, holding periods and day counts. */
export const SAMPLE_AS_OF = "04/11/2026";
/** The price note under the lot totals. */
export const PRICE_AS_OF = `Price as of ${SAMPLE_AS_OF}`;
/** Federal rates on short- and long-term gains, as the sample's tax bracket ("24% ST / 15% LT"). */
export const TAX_RATES = { shortTerm: 0.24, longTerm: 0.15 } as const;

export type Account = "taxable" | "traditional IRA" | "Roth IRA";
export type AssetClass = "US equity" | "International equity" | "Bonds" | "Reserves";
/** The target allocation, in percent of the portfolio. */
export const TARGET: Record<AssetClass, number> = { "US equity": 40, "International equity": 15, Bonds: 35, Reserves: 10 };

export interface SampleLot {
  /** Acquisition date, MM/DD/YYYY. */
  acquired: string;
  shares: number;
  costPerShare: number;
  /** A short-term lot flagged as worth waiting for: it shows the hold-period notice. */
  waitAndSave?: boolean;
}
export interface SampleFund {
  name: string;
  symbol: string;
  account: Account;
  assetClass: AssetClass;
  /** The price per share as of SAMPLE_AS_OF. */
  price: number;
  lots: readonly SampleLot[];
}

const lot = (acquired: string, shares: number, costPerShare: number, waitAndSave = false): SampleLot => ({ acquired, shares, costPerShare, ...(waitAndSave ? { waitAndSave } : {}) });

/** Every holding, by key. The stories and previews show the first three; the others complete the portfolio. */
export const FUNDS = {
  growth: {
    name: "Sample Growth Fund", symbol: "SGF01", account: "taxable", assetClass: "US equity", price: 145.2,
    lots: [lot("03/15/2004", 200, 35.2), lot("11/20/2008", 300, 25.4), lot("06/10/2012", 250, 45.8), lot("09/15/2016", 200, 62.3), lot("04/01/2020", 150, 72.5), lot("07/15/2023", 100, 110.2), lot("11/10/2024", 75, 117.37), lot("08/15/2025", 150, 132.4), lot("11/20/2025", 172, 130.53, true)],
  },
  bond: {
    name: "Sample Bond Fund", symbol: "SBF02", account: "taxable", assetClass: "Bonds", price: 10.36,
    lots: [lot("07/15/2019", 1500, 11.2), lot("10/20/2021", 2000, 11.45), lot("05/10/2023", 1500, 9.65), lot("09/20/2025", 600, 9.22)],
  },
  international: {
    name: "Sample International Fund With A Long Name", symbol: "SIF03", account: "taxable", assetClass: "International equity", price: 38.75,
    lots: [lot("05/20/2006", 500, 18.4), lot("08/15/2010", 700, 22.6), lot("03/10/2015", 400, 28.9), lot("11/20/2019", 500, 32.4), lot("06/10/2022", 600, 34.2), lot("09/05/2024", 500, 27.2), lot("04/25/2025", 400, 37.2, true)],
  },
  reserves: {
    name: "Sample Reserves Fund", symbol: "SRF04", account: "taxable", assetClass: "Reserves", price: 10.42,
    lots: [lot("04/10/2018", 2000, 10.35), lot("08/20/2021", 2500, 10.65), lot("02/15/2023", 1500, 10.78), lot("06/10/2024", 2100, 10.38)],
  },
  iraBond: {
    name: "Sample Bond Fund", symbol: "SBF02", account: "traditional IRA", assetClass: "Bonds", price: 10.36,
    lots: [lot("03/20/2008", 3000, 9.85), lot("07/15/2012", 2000, 10.1), lot("11/10/2016", 1800, 10.55), lot("05/15/2020", 2000, 11.2), lot("08/10/2023", 1500, 9.3), lot("08/20/2024", 1700, 9.12)],
  },
  treasury: {
    name: "Sample Treasury Fund", symbol: "STF05", account: "traditional IRA", assetClass: "Bonds", price: 10.85,
    lots: [lot("06/15/2009", 2000, 10.4), lot("03/20/2014", 2500, 10.6), lot("09/10/2018", 2000, 10.9), lot("04/15/2022", 1500, 11.2), lot("10/05/2024", 1000, 10.75), lot("06/15/2025", 300, 10.9)],
  },
  index: {
    name: "Sample Index Fund", symbol: "SXF06", account: "Roth IRA", assetClass: "US equity", price: 548.3,
    lots: [lot("04/15/2010", 50, 105.2), lot("08/20/2014", 40, 185.4), lot("01/15/2018", 35, 260.8), lot("09/10/2020", 30, 348.6), lot("12/20/2022", 25, 420.3), lot("07/15/2024", 20, 512.4), lot("11/10/2025", 40, 535.2)],
  },
} as const satisfies Record<string, SampleFund>;
export type FundKey = keyof typeof FUNDS;

/** The lots the stories and previews show by name, so no other file writes a lot's date. */
export const NAMED_LOTS = {
  /** The growth fund's oldest lot: a long-term gain. */
  gain: { fund: "growth", acquired: "03/15/2004" },
  /** Its second oldest. */
  secondGain: { fund: "growth", acquired: "11/20/2008" },
  /** The bond fund's lot with the largest loss. */
  loss: { fund: "bond", acquired: "10/20/2021" },
  /** The growth fund's short-term lot with the lowest gain (the sample sale's). */
  shortTermGain: { fund: "growth", acquired: "08/15/2025" },
  /** The growth fund's lot that becomes long-term soon. */
  holdPeriod: { fund: "growth", acquired: "11/20/2025" },
} as const satisfies Record<string, { fund: FundKey; acquired: string }>;
export type LotName = keyof typeof NAMED_LOTS;

/** Shares sold from one lot, as a dollar amount of it (the shares are amount ÷ price, unrounded). */
export interface Pick {
  fund: FundKey;
  /** The lot's acquisition date. */
  lot: string;
  amount: number;
}
/**
 * The sample sales. automated: $25,000.00 from the taxable account, as the method chose it (the growth fund's
 * short-term lot with the lowest gain, the bond fund's long-term lot with the largest loss). traditionalIra and rothIra:
 * $25,000.00 from each IRA.
 */
export const SALES = {
  automated: [
    { fund: "growth", lot: "08/15/2025", amount: 15000 },
    { fund: "bond", lot: "10/20/2021", amount: 10000 },
  ],
  traditionalIra: [
    { fund: "treasury", lot: "04/15/2022", amount: 16275 },
    { fund: "treasury", lot: "09/10/2018", amount: 8725 },
  ],
  rothIra: [{ fund: "index", lot: "04/15/2010", amount: 25000 }],
} as const satisfies Record<string, readonly Pick[]>;
export type SaleKey = keyof typeof SALES;

/** Gains already realized this year in the taxable account. */
export const YTD_REALIZED = { shortTerm: 1245, longTerm: 8750 } as const;

// ---- arithmetic ----

const cents = (x: number) => Math.round((x + Math.sign(x) * 1e-9) * 100) / 100;
const parseDate = (mdy: string) => {
  const [m, d, y] = mdy.split("/").map(Number);
  return Date.UTC(y, m - 1, d);
};
const DAY = 86_400_000;

/** The date a lot acquired on `acquired` turns long-term: the day after the anniversary (UTC milliseconds). */
export function longTermFrom(acquired: string): number {
  const [m, d, y] = acquired.split("/").map(Number);
  return Date.UTC(y + 1, m - 1, d) + DAY;
}
/** Whether a lot is long-term as of SAMPLE_AS_OF. */
export const isLongTerm = (acquired: string) => parseDate(SAMPLE_AS_OF) >= longTermFrom(acquired);
/** Days from SAMPLE_AS_OF until a short-term lot turns long-term (0 once it is). */
export const daysToLongTerm = (acquired: string) => Math.max(0, Math.round((longTermFrom(acquired) - parseDate(SAMPLE_AS_OF)) / DAY));

export function findLot(fund: FundKey, acquired: string): SampleLot {
  const found = FUNDS[fund].lots.find((l) => l.acquired === acquired);
  if (!found) throw new Error(`No sample lot ${acquired} in ${fund}`);
  return found;
}
/** A fund's balance: its lots' shares at its price. */
export const fundBalance = (fund: FundKey) => FUNDS[fund].lots.reduce((s, l) => s + l.shares * FUNDS[fund].price, 0);
export const fundShares = (fund: FundKey) => FUNDS[fund].lots.reduce((s, l) => s + l.shares, 0);
/** The whole portfolio's value. */
export const portfolioBalance = () => (Object.keys(FUNDS) as FundKey[]).reduce((s, f) => s + fundBalance(f), 0);

/** One pick's shares, proceeds, cost and gain, unrounded, and its term. */
export function pickFigures(p: Pick) {
  const l = findLot(p.fund, p.lot);
  const shares = p.amount / FUNDS[p.fund].price;
  const cost = shares * l.costPerShare;
  return { shares, proceeds: p.amount, cost, gain: p.amount - cost, longTerm: isLongTerm(p.lot) };
}
/** A set of picks' short- and long-term gains (rounded to cents) and totals. */
export function saleFigures(picks: readonly Pick[]) {
  const f = picks.map(pickFigures);
  const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
  return {
    amount: sum(f.map((x) => x.proceeds)),
    shares: sum(f.map((x) => x.shares)),
    cost: sum(f.map((x) => x.cost)),
    gain: cents(sum(f.map((x) => x.gain))),
    shortTerm: cents(sum(f.filter((x) => !x.longTerm).map((x) => x.gain))),
    longTerm: cents(sum(f.filter((x) => x.longTerm).map((x) => x.gain))),
  };
}
/**
 * Federal tax on a sale's short- and long-term gains, netted as the tax rules net them: a loss in one term offsets a
 * gain in the other, and what's left is taxed at the rate of the term that's left; a net loss is taxed nothing.
 */
export function netTax(shortTerm: number, longTerm: number): number {
  if (shortTerm >= 0 && longTerm >= 0) return cents(shortTerm * TAX_RATES.shortTerm + longTerm * TAX_RATES.longTerm);
  const net = shortTerm + longTerm;
  if (net <= 0) return 0;
  return cents(net * (shortTerm > 0 ? TAX_RATES.shortTerm : TAX_RATES.longTerm));
}
/**
 * A sale's federal tax by account: in a taxable account, its gains netted (netTax); in a traditional IRA the whole
 * amount is ordinary income, taxed at the ordinary income rate (the short-term rate); in a Roth IRA none.
 */
export function saleTax(account: Account, amount: number, shortTerm: number, longTerm: number): number {
  if (account === "taxable") return netTax(shortTerm, longTerm);
  return account === "traditional IRA" ? cents(amount * TAX_RATES.shortTerm) : 0;
}
/** The waiting saving on a short-term gain: the difference between the two rates. */
export const waitSaving = (gain: number) => cents(gain * (TAX_RATES.shortTerm - TAX_RATES.longTerm));

type Classes = Record<string, readonly AssetClass[]>;
/** The change in each class's share of the portfolio (percentage points, unrounded) when `picks` are sold. */
export function impact(picks: readonly Pick[], classes: Classes) {
  const total = portfolioBalance();
  const sold = picks.reduce((s, p) => s + p.amount, 0);
  return Object.entries(classes).map(([label, members]) => {
    const value = (Object.keys(FUNDS) as FundKey[]).filter((f) => members.includes(FUNDS[f].assetClass)).reduce((s, f) => s + fundBalance(f), 0);
    const out = picks.filter((p) => members.includes(FUNDS[p.fund].assetClass)).reduce((s, p) => s + p.amount, 0);
    const before = (value / total) * 100;
    const after = ((value - out) / (total - sold)) * 100;
    const target = members.reduce((s, c) => s + TARGET[c], 0);
    const status = Math.abs(after - target) < Math.abs(before - target) ? "toward" : Math.abs(after - target) > Math.abs(before - target) ? "away" : "neutral";
    return { label, change: after - before, status: status as "neutral" | "toward" | "away" };
  });
}

// ---- formats (as the components show them) ----

const MINUS = "−";
/**
 * A number with `decimals` decimals and commas between thousands ("1,322.31"), formatted by hand: Figma's plugin sandbox
 * has no Intl, and its toLocaleString ignores the locale and the options ("1322.31", "0"), so nothing the plugin runs
 * may use them. It rounds as Intl does: the shortest decimal form of the number (what String(x) prints, so 12345.675
 * stays 12345.675, not the binary 12345.67499…) rounded half away from zero; check:sample-data compares it with
 * toLocaleString("en-US", …) in Node over a wide range of values. For |x| below 1e21.
 */
export function grouped(x: number, decimals: number): string {
  const negative = x < 0 || Object.is(x, -0);
  let s = String(Math.abs(x));
  if (s.includes("e")) s = Math.abs(x) < 1 ? "0" : s; // below 1e-6 rounds to zero at these decimals; 1e21 and up aren't amounts
  const [intIn, fracIn = ""] = s.split(".");
  const frac = fracIn.padEnd(decimals + 1, "0");
  let digits = intIn + frac.slice(0, decimals);
  if (frac.charCodeAt(decimals) >= 53) {
    // Add one to the last kept digit, carrying (a tie, "5" and nothing after, also goes up: away from zero).
    const d = digits.split("");
    let i = d.length - 1;
    while (i >= 0 && d[i] === "9") d[i--] = "0";
    if (i >= 0) d[i] = String(Number(d[i]) + 1);
    else d.unshift("1");
    digits = d.join("");
  }
  const int = decimals ? digits.slice(0, digits.length - decimals) : digits;
  const fracOut = decimals ? digits.slice(digits.length - decimals) : "";
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative ? "-" : "") + (decimals ? `${withCommas}.${fracOut}` : withCommas);
}
/** Dollars with cents: "$1,322.31"; signed: "+$1,322.31", "−$1,052.12", and zero always "$0.00". */
export function dollars(x: number, signed = false): string {
  const v = cents(x);
  const sign = v === 0 || !signed ? (v < 0 ? MINUS : "") : v > 0 ? "+" : MINUS;
  return `${sign}$${grouped(Math.abs(v), 2)}`;
}
/** Shares in three decimals: "103.306". */
export const shares3 = (x: number) => grouped(x, 3);
/** A signed percentage-point change in one decimal: "−1.0%". */
export const points = (x: number) => {
  const v = Math.round(x * 10) / 10;
  return `${v > 0 ? "+" : v < 0 ? MINUS : ""}${Math.abs(v).toFixed(1)}%`;
};
/** A share of the portfolio in one decimal: "2.9% of $870,619.40". */
export const shareOfPortfolio = (amount: number) => `${(Math.round((amount / portfolioBalance()) * 1000) / 10).toFixed(1)}% of ${dollars(portfolioBalance())}`;

// ---- the values the components take ----

/** A Lot detail row's text values for one lot (Direction and Notice included). */
export function lotRow(fund: FundKey, acquired: string) {
  const l = findLot(fund, acquired);
  const price = FUNDS[fund].price;
  const value = cents(l.shares * price);
  const cost = cents(l.shares * l.costPerShare);
  const gain = cents(value - cost);
  const days = daysToLongTerm(acquired);
  const hold = Boolean(l.waitAndSave) && days > 0;
  return {
    direction: (gain < 0 ? "loss" : "gain") as "gain" | "loss",
    notice: (hold ? "hold-period" : "none") as "none" | "hold-period",
    sharesOwned: shares3(l.shares),
    totalCost: dollars(cost),
    estGainLoss: dollars(gain, true),
    perShare: dollars(price - l.costPerShare, true),
    estProceeds: dollars(value),
    dateAcquired: acquired,
    ...(hold ? { noticeText: `Your estimated tax goes down by ${dollars(waitSaving(gain))} if you wait until this lot becomes long-term, in ${days} days.` } : {}),
  };
}
/** A named lot's Lot detail row values. */
export const namedLot = (name: LotName) => lotRow(NAMED_LOTS[name].fund, NAMED_LOTS[name].acquired);
/** The hold-period badge's words for a lot: "Wait & save $227.09". */
export const waitAndSave = (fund: FundKey, acquired: string) => {
  const l = findLot(fund, acquired);
  return `Wait & save ${dollars(waitSaving(cents(l.shares * FUNDS[fund].price) - cents(l.shares * l.costPerShare)))}`;
};
/** The hold-period badge's words for a named lot. */
export const waitAndSaveOf = (name: LotName) => waitAndSave(NAMED_LOTS[name].fund, NAMED_LOTS[name].acquired);
/** A fund's lots by term, in acquisition order. */
export const lotsByTerm = (fund: FundKey, longTerm: boolean) => FUNDS[fund].lots.filter((l) => isLongTerm(l.acquired) === longTerm).map((l) => l.acquired);

/** A Fund row's text values for a fund, and its part of a sale if it has one. */
export function fundRow(fund: FundKey, sale?: SaleKey) {
  const f = FUNDS[fund];
  const base = { fundName: f.name, symbol: f.symbol, shares: `${shares3(fundShares(fund))} SHARES`, balance: dollars(fundBalance(fund)) };
  const picks = sale ? (SALES[sale] as readonly Pick[]).filter((p) => p.fund === fund) : [];
  if (!picks.length) return { ...base, sellAmount: "", estShortTermGains: "—", estLongTermGains: "—", estTax: "—", impact: "—", impactStatus: "neutral" as const };
  const s = saleFigures(picks);
  const [i] = impact(picks, { [f.assetClass]: [f.assetClass] });
  return {
    ...base,
    sellAmount: dollars(s.amount),
    estShortTermGains: dollars(s.shortTerm, true),
    estLongTermGains: dollars(s.longTerm, true),
    estTax: f.account === "taxable" ? dollars(saleTax(f.account, s.amount, s.shortTerm, s.longTerm)) : "N/A",
    impact: `${points(i.change)} ${f.assetClass}`,
    impactStatus: i.status,
  };
}
/** Lot detail totals' values for the picks from one fund (Direction included). */
export function lotTotals(picks: readonly Pick[]) {
  const s = saleFigures(picks);
  return {
    direction: (s.gain > 0 ? "gain" : s.gain < 0 ? "loss" : "none") as "none" | "gain" | "loss",
    sharesToSell: shares3(s.shares),
    totalCost: dollars(s.cost),
    estGainLoss: dollars(s.gain, true),
    estProceeds: dollars(s.amount),
    priceAsOf: PRICE_AS_OF,
    pricePerShare: `${dollars(FUNDS[picks[0].fund].price)} per share`,
  };
}
/** The banner's impact lines: all stocks (US and international) and bonds. */
export const BANNER_CLASSES: Record<string, readonly AssetClass[]> = { Stocks: ["US equity", "International equity"], Bonds: ["Bonds"] };

/** A Summary banner's input values; the ones its account type doesn't show are left out. */
export interface BannerValues {
  accountType: Account;
  saleTotal: string;
  saleShare: string;
  estTax: string;
  impact1: string;
  impact1Status: "neutral" | "toward" | "away";
  impact2: string;
  impact2Status: "neutral" | "toward" | "away";
  showBreakdown: boolean;
  taxBracket?: string;
  ytdShortTerm?: string;
  ytdLongTerm?: string;
  estShortTermGains?: string;
  estLongTermGains?: string;
  incomeTaxRate?: string;
  estGainLoss?: string;
  penalty?: string;
}

/**
 * A Summary banner's values for a sale (Account type included): the sale total and its share of the portfolio, the
 * rate, the year's realized gains (taxable), the gains or the one gain or loss, the tax by account, the penalty (IRAs,
 * none at the sample investor's age: N/A), and the impact lines. beforeAnAmount: the taxable banner before any amount,
 * dashes and no Breakdown.
 */
export function bannerValues(sale: SaleKey, options: { beforeAnAmount?: boolean } = {}): BannerValues {
  const picks = SALES[sale] as readonly Pick[];
  const account = FUNDS[picks[0].fund].account;
  const s = saleFigures(picks);
  const pct = (r: number) => `${Math.round(r * 100)}%`;
  const [stocks, bonds] = impact(picks, BANNER_CLASSES);
  const before = Boolean(options.beforeAnAmount);
  const dash = "\u2014";
  const base: BannerValues = {
    accountType: account,
    saleTotal: before ? dash : dollars(s.amount),
    saleShare: before ? "0.0% of portfolio" : shareOfPortfolio(s.amount),
    estTax: before ? dash : dollars(saleTax(account, s.amount, s.shortTerm, s.longTerm)),
    impact1: before ? dash : `${points(stocks.change)} ${stocks.label}`,
    impact1Status: before ? "neutral" : stocks.status,
    impact2: before ? dash : `${points(bonds.change)} ${bonds.label}`,
    impact2Status: before ? "neutral" : bonds.status,
    showBreakdown: !before,
  };
  if (account === "taxable") {
    return {
      ...base,
      taxBracket: `${pct(TAX_RATES.shortTerm)} ST / ${pct(TAX_RATES.longTerm)} LT`,
      ytdShortTerm: `ST ${dollars(YTD_REALIZED.shortTerm)}`,
      ytdLongTerm: `LT ${dollars(YTD_REALIZED.longTerm)}`,
      estShortTermGains: before ? dash : dollars(s.shortTerm, true),
      estLongTermGains: before ? dash : dollars(s.longTerm, true),
    };
  }
  return {
    ...base,
    ...(account === "traditional IRA" ? { incomeTaxRate: pct(TAX_RATES.shortTerm) } : {}),
    estGainLoss: before ? dash : dollars(s.gain, true),
    penalty: "N/A",
  };
}

/** The picks of one fund in a sale. */
export const picksOf = (sale: SaleKey, fund: FundKey) => (SALES[sale] as readonly Pick[]).filter((p) => p.fund === fund);
