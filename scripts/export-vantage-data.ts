// Writes data/vantage-2026-04.json: the sample portfolio (definitions/sample.ts) in the shape Vantage's tax engine reads
// (angular/src/examples/vantage/engine/portfolio.ts). Every fund, lot, price, rate, target, realized gain and required
// distribution comes from sample.ts, and every total is worked out from the lots, so the file can't disagree with the
// figures Copper's stories show. What sample.ts doesn't hold is written here: the ids, the accounting methods each
// account allows, and the investor (73, so a required distribution applies and no early-withdrawal penalty does).
//
// A lot turns long-term the day after the anniversary of its purchase, as sample.ts counts it.
//
// It writes the same file twice: data/, which the demo kit gives the AI tool, and angular/src/examples/vantage/data/,
// which Vantage's screens import (an example uses only its own files).
//
// Usage: npm run export:vantage-data   (tsx scripts/export-vantage-data.ts [--check])
//   --check writes nothing and fails if either file isn't what this script would write (npm run check:vantage-data).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  ACCOUNTS, FUNDS, SAMPLE_AS_OF, TARGET, TAX_RATES, TAX_YEAR, YTD_REALIZED,
  daysToLongTerm, isLongTerm, longTermFrom, maskedNumber, rmd, waitSaving,
  type Account, type AssetClass, type FundKey, type SampleFund, type SampleLot,
} from "../definitions/sample";
import type { PortfolioFile } from "../angular/src/examples/vantage/engine/portfolio";
import type { User } from "../angular/src/examples/vantage/engine/types";

const FILES = ["data/vantage-2026-04.json", "angular/src/examples/vantage/data/vantage-2026-04.json"];

const cents = (x: number) => Math.round((x + Math.sign(x) * 1e-9) * 100) / 100;
const sum = (xs: number[]) => cents(xs.reduce((s, x) => s + x, 0));
/** MM/DD/YYYY, or UTC milliseconds, as YYYY-MM-DD. */
const iso = (date: string | number) => (typeof date === "number" ? new Date(date).toISOString().slice(0, 10) : date.replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$1-$2"));

const PORTFOLIO_ID = "PRT-000001";
const USER_ID = "USR-000001";
const AS_OF = iso(SAMPLE_AS_OF);

const ACCOUNT: Record<Account, { id: string; type: string; lots: string; methods: string[] }> = {
  taxable: { id: "taxable", type: "taxable_brokerage", lots: "T", methods: ["FIFO", "average_cost", "specific_lot_identification"] },
  // A traditional IRA's lots can't be chosen by hand
  "traditional IRA": { id: "traditional-ira", type: "traditional_IRA", lots: "IRA", methods: ["FIFO", "average_cost"] },
  "Roth IRA": { id: "roth-ira", type: "roth_IRA", lots: "ROTH", methods: ["FIFO", "average_cost", "specific_lot_identification"] },
};
const CLASS: Record<AssetClass, string> = { "US equity": "domestic_equity", "International equity": "international_equity", Bonds: "domestic_bonds", Reserves: "short_term_reserves" };

const funds = (Object.keys(FUNDS) as FundKey[]).map((key) => FUNDS[key] as SampleFund);
const balance = (f: SampleFund) => sum(f.lots.map((l) => l.shares * f.price));
const total = sum(funds.map(balance));
const share = (c: AssetClass) => cents((funds.filter((f) => f.assetClass === c).reduce((s, f) => s + balance(f), 0) / total) * 100);

function lot(f: SampleFund, l: SampleLot, n: number) {
  const value = cents(l.shares * f.price), cost = cents(l.shares * l.costPerShare), gain = cents(value - cost);
  const long = isLongTerm(l.acquired);
  const days = daysToLongTerm(l.acquired);
  const from = iso(longTermFrom(l.acquired));
  const term = long ? ("LT" as const) : ("ST" as const);
  return {
    lot_id: `${ACCOUNT[f.account].lots}-${f.symbol}-${String(n + 1).padStart(2, "0")}`,
    acquisition_date: iso(l.acquired),
    shares: l.shares,
    cost_basis_per_share: l.costPerShare,
    total_cost_basis: cost,
    current_nav: f.price,
    current_value: value,
    unrealized_gain_loss: gain,
    holding_period: term,
    days_to_lt_conversion: long ? null : days,
    ...(long ? {} : { lt_conversion_date: from }),
    ...(l.waitAndSave
      ? {
          wait_and_save_flag: true,
          wait_and_save_detail: {
            days_until_lt: days,
            lt_conversion_date: from,
            unrealized_gain: gain,
            tax_if_sold_now_st_rate_24pct: cents(gain * TAX_RATES.shortTerm),
            tax_if_sold_after_conversion_lt_rate_15pct: cents(gain * TAX_RATES.longTerm),
            estimated_tax_savings_by_waiting: waitSaving(gain),
            note: "The whole lot's gain, taxed at the short-term rate today or at the long-term rate from its long-term date.",
          },
        }
      : {}),
    // A loss can offset gains only in the taxable account
    ...(f.account === "taxable" && gain < 0
      ? { harvestable_loss_flag: true, harvestable_loss_detail: { unrealized_loss: gain, holding_period: term, note: "Selling this lot realizes a loss that offsets realized gains." } }
      : {}),
  };
}

function holding(f: SampleFund) {
  const lots = f.lots.map((l, i) => lot(f, l, i));
  const gain = (term: string) => sum(lots.filter((l) => l.holding_period === term).map((l) => l.unrealized_gain_loss));
  return {
    fund_id: f.symbol,
    fund_name: f.name,
    asset_class: CLASS[f.assetClass],
    total_shares: f.lots.reduce((s, l) => s + l.shares, 0),
    current_balance: balance(f),
    current_allocation_weight_pct: cents((balance(f) / total) * 100),
    available_accounting_methods: ACCOUNT[f.account].methods,
    unrealized_st_gain_loss: gain("ST"),
    unrealized_lt_gain_loss: gain("LT"),
    total_unrealized_gain_loss: sum(lots.map((l) => l.unrealized_gain_loss)),
    total_cost_basis: sum(lots.map((l) => l.total_cost_basis)),
    lots,
  };
}

const distribution = rmd();
const { priorYearEnd, factor } = ACCOUNTS["traditional IRA"].rmd;
const data: { about: Record<string, unknown>; user: User } & PortfolioFile = {
  about: {
    description: "Vantage's sample portfolio. All of it is fictional: the investor, the accounts, the funds and every figure. Written by scripts/export-vantage-data.ts from definitions/sample.ts; don't edit it.",
    as_of_date: AS_OF,
    default_tax_rates: { st_rate: TAX_RATES.shortTerm, lt_rate: TAX_RATES.longTerm },
    filing_status: "single",
  },
  user: {
    user_id: USER_ID,
    display_name: "Sample Investor",
    age: 73,
    birth_year: 1953,
    first_session_completed: true,
    prior_session: { session_id: "SES-000001", session_status: "completed", session_duration_minutes: 18, scenario_saved: true },
  },
  portfolio: {
    portfolio_id: PORTFOLIO_ID,
    user_id: USER_ID,
    total_investable_balance: total,
    current_allocation: {
      domestic_equity_pct: share("US equity"),
      international_equity_pct: share("International equity"),
      domestic_bonds_pct: share("Bonds"),
      short_term_reserves_pct: share("Reserves"),
    },
  },
  target_allocation: {
    allocation_id: "TGT-000001",
    portfolio_id: PORTFOLIO_ID,
    domestic_equity_pct: TARGET["US equity"],
    international_equity_pct: TARGET["International equity"],
    domestic_bonds_pct: TARGET.Bonds,
    short_term_reserves_pct: TARGET.Reserves,
    fund_level_targets: null,
    source: "allocation_tool",
    as_of_date: AS_OF,
  },
  accounts: (Object.keys(ACCOUNTS) as Account[]).map((key) => {
    const held = funds.filter((f) => f.account === key);
    return {
      account_id: ACCOUNT[key].id,
      portfolio_id: PORTFOLIO_ID,
      account_type: ACCOUNT[key].type,
      account_balance: sum(held.map(balance)),
      rmd_applicable: key === "traditional IRA",
      settlement_account_id: "SETT-000001",
      masked_number: maskedNumber(key),
      holdings: held.map(holding),
    };
  }),
  rmd_records: [
    {
      rmd_id: "RMD-000001",
      account_id: ACCOUNT["traditional IRA"].id,
      tax_year: Number(TAX_YEAR),
      account_balance_prior_year_end: priorYearEnd,
      irs_life_expectancy_factor: factor,
      rmd_required_for_year: distribution.required,
      rmd_distributed_ytd: distribution.taken,
      rmd_remaining: distribution.remaining,
      as_of_date: AS_OF,
      source: "sample",
    },
  ],
  ytd_gains_record: {
    ytd_id: "YTD-000001",
    portfolio_id: PORTFOLIO_ID,
    tax_year: Number(TAX_YEAR),
    st_gains_realized_ytd: YTD_REALIZED.shortTerm,
    lt_gains_realized_ytd: YTD_REALIZED.longTerm,
    as_of_date: AS_OF,
    data_completeness_flag: "complete",
    source: "sample",
  },
};

const text = JSON.stringify(data, null, 2) + "\n";
const lots = data.accounts.flatMap((a) => a.holdings).flatMap((h) => h.lots).length;
const holds = `${data.accounts.length} accounts, ${data.accounts.flatMap((a) => a.holdings).length} holdings, ${lots} lots, $${total.toFixed(2)}, as of ${AS_OF}`;
const pathOf = (file: string) => resolve(import.meta.dirname, "..", file);
if (process.argv.includes("--check")) {
  const stale = FILES.filter((file) => {
    try {
      return readFileSync(pathOf(file), "utf8").replace(/\r\n/g, "\n") !== text;
    } catch {
      return true; // missing
    }
  });
  if (stale.length) {
    console.error(`${stale.join(" and ")}: out of date with definitions/sample.ts. Run \`npm run export:vantage-data\`.`);
    process.exit(1);
  }
  console.log(`${FILES.join(" and ")}: up to date (${holds}).`);
} else {
  for (const file of FILES) {
    mkdirSync(dirname(pathOf(file)), { recursive: true });
    writeFileSync(pathOf(file), text);
  }
  console.log(`Wrote ${FILES.join(" and ")} (${holds}).`);
}
