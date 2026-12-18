/**
 * The order's figures, the saving, the portfolio after a sale, the record kept of it, the sample scenarios, the target
 * and the sentences. Every sale is a real call to the engine on the sample portfolio; the figures expected are the ones
 * Copper's sample shows (definitions/sample.ts) or the earlier version of the product showed for the same sale.
 */

import { describe, test } from 'node:test'
import { expect } from './expect'
import { testPortfolio } from './test-portfolio'
import { runOptimization } from '../../src/examples/vantage/engine/index'
import {
  nextOrderNumber, orderFigures, orderRecord, portfolioAfter, saleFrom, saleFromScenario, savingAgainstOldestFirst,
  taxOnRecord,
} from '../../src/examples/vantage/engine/order'
import { sellByHand, type FundByHand } from '../../src/examples/vantage/engine/manual'
import { sampleScenarios } from '../../src/examples/vantage/engine/sample-scenarios'
import { buildScenarioFromFundResults } from '../../src/examples/vantage/engine/scenario-builder'
import { direction, fundImpact, saleImpact, withTarget } from '../../src/examples/vantage/engine/target'
import { plainSummary } from '../../src/examples/vantage/engine/plain-summary'
import type { Portfolio, Recommendation } from '../../src/examples/vantage/engine/types'

const RATES = { st_rate: 0.24, lt_rate: 0.15 }
const recommend = (portfolio: Portfolio, amount: number, account = 'taxable', priority: 'tax-first' | 'balance-first' = 'tax-first') =>
  runOptimization({ portfolio, targetSaleAmount: amount, activeAccountId: account, mode: 'automated', optimizationPriority: priority, activeTaxRates: RATES }) as Recommendation
const order = (portfolio: Portfolio, amount: number, account = 'taxable') => {
  const sale = saleFrom(recommend(portfolio, amount, account), account)
  return { sale, figures: orderFigures(sale, portfolio, RATES) }
}

describe('the order for $25,000.00 from the taxable account', () => {
  const portfolio = testPortfolio()
  const { sale, figures } = order(portfolio, 25000)

  test('gains, losses, net, tax, rate and net proceeds', () => {
    expect(figures.total_sale_amount).toBe(25000)
    expect(figures.share_of_portfolio).toBe(2.87)
    expect(figures.st_capital_gains).toBe(1322.31)
    expect(figures.lt_capital_gains).toBe(0)
    expect(figures.losses_harvested).toBe(-1052.12)
    expect(figures.net_taxable_gain).toBe(270.19)
    expect(figures.est_net_tax).toBe(64.85)
    expect(figures.effective_rate).toBe(0.26)
    expect(figures.est_net_proceeds).toBe(24935.15)
  })

  test('the saving against oldest lots first nets both sides the same way: $1,518.07', () => {
    expect(savingAgainstOldestFirst(figures, RATES)).toBe(1518.07)
  })

  test('the portfolio after it: balances, the lots sold, the year\'s gains; the one before is unchanged', () => {
    const after = portfolioAfter(portfolio, figures)
    expect(after.total_investable_balance).toBe(845619.4)
    expect(after.accounts[0].account_balance).toBe(488802.4)
    expect(after.ytd_gains_record!.st_gains_realized_ytd).toBe(2567.31)
    expect(after.ytd_gains_record!.lt_gains_realized_ytd).toBe(7697.88)
    const lot = after.accounts[0].holdings[0].lots.find(l => l.lot_id === 'T-SGF01-08')!
    expect(lot.shares).toBe(46.69)
    expect(lot.current_value).toBe(6780)
    expect(portfolio.total_investable_balance).toBe(870619.4)
  })

  test('a second sale, $10,000.00 from what the first left: two other funds, $24.43', () => {
    const next = order(portfolioAfter(portfolio, figures), 10000)
    expect(next.figures.lines.map(l => l.fund_id).join()).toBe('SIF03,SRF04')
    expect(next.figures.st_capital_gains).toBe(240)
    expect(next.figures.losses_harvested).toBe(-138.2)
    expect(next.figures.est_net_tax).toBe(24.43)
  })

  test('the record: its number, date, account, rates and the year so far', () => {
    const record = orderRecord(figures, sale, portfolio, RATES, [], '2026-04-11')
    expect(record.transaction_id).toBe('ORD-000123')
    expect(record.committed_timestamp).toBe('2026-04-11')
    expect(record.account_type).toBe('taxable_brokerage')
    expect(record.cumulative_ytd_st_gains).toBe(2567.31)
    expect(record.cumulative_ytd_lt_gains).toBe(7697.88)
    expect(record.tax_savings_vs_fifo).toBe(1518.07)
    expect(record.stocks_before_pct).toBe(57.77)
    expect(record.st_rate).toBe(0.24)
    expect(nextOrderNumber([record])).toBe('ORD-000124')
    expect(taxOnRecord([record, { ...record, est_tax_at_active_rate: 24.43 }])).toBe(89.28)
  })
})

describe('an order from an IRA', () => {
  const portfolio = testPortfolio()

  test('traditional IRA: the whole amount is income; no saving to claim', () => {
    const { figures } = order(portfolio, 25000, 'traditional-ira')
    expect(figures.est_net_tax).toBe(6000)
    expect(figures.est_net_proceeds).toBe(19000)
    expect(savingAgainstOldestFirst(figures, RATES)).toBe(undefined)
  })

  test('Roth IRA: no tax', () => {
    const { figures } = order(portfolio, 25000, 'roth-ira')
    expect(figures.est_net_tax).toBe(0)
    expect(figures.est_net_proceeds).toBe(25000)
  })

  test('the year\'s realized gains count the taxable account only: an IRA\'s sale leaves them as they were', () => {
    for (const account of ['traditional-ira', 'roth-ira']) {
      const { sale, figures } = order(portfolio, 25000, account)
      const year = portfolioAfter(portfolio, figures).ytd_gains_record!
      expect(year.st_gains_realized_ytd).toBe(1245)
      expect(year.lt_gains_realized_ytd).toBe(8750)
      const record = orderRecord(figures, sale, portfolio, RATES, [], '2026-04-11')
      expect(record.cumulative_ytd_st_gains).toBe(1245)
      expect(record.cumulative_ytd_lt_gains).toBe(8750)
    }
  })
})

describe('an order by average cost', () => {
  const portfolio = testPortfolio()
  const result = sellByHand(portfolio, 'taxable', [{ fund_id: 'SGF01', method: 'AvgCost', sell_amount: 15000 }], RATES)
  const after = portfolioAfter(portfolio, orderFigures(saleFrom(result, 'taxable'), portfolio, RATES)).accounts[0].holdings[0]

  test('every lot gives its part: the shares, the cost and the balance fall together', () => {
    expect(after.current_balance).toBe(216884.4)
    expect(after.total_shares).toBeCloseTo(1597 - 15000 / 145.2, 1)
    expect(Math.abs(after.total_shares * 145.2 - after.current_balance) < 5).toBe(true)
    expect(after.lots.length).toBe(portfolio.accounts[0].holdings[0].lots.length)
    expect(after.total_cost_basis).toBeCloseTo(portfolio.accounts[0].holdings[0].total_cost_basis - result.fund_results[0].lots_sold[0].cost_basis, 0)
  })
})

describe('what waiting for a lot saves', () => {
  test('all of the 04/25/2025 lot: the $55.80 the data file gives, rounded once', () => {
    // Only that lot left to sell, so the recommendation has to take it
    const portfolio = testPortfolio()
    const taxable = portfolio.accounts[0]
    taxable.holdings = taxable.holdings.filter(h => h.fund_id === 'SIF03')
    taxable.holdings[0].lots = taxable.holdings[0].lots.filter(l => l.lot_id === 'T-SIF03-07')
    const lot = taxable.holdings[0].lots[0]
    const notice = recommend(portfolio, lot.current_value).wait_and_save_notices.find(n => n.lot_id === lot.lot_id)!
    expect(notice.tax_savings_by_waiting).toBe(55.8)
    expect(notice.tax_savings_by_waiting).toBe(lot.wait_and_save_detail!.estimated_tax_savings_by_waiting)
  })
})

describe('the three sample scenarios', () => {
  const portfolio = testPortfolio()
  const scenarios = sampleScenarios(portfolio, RATES)

  test('$25,000.00 each; net tax $64.85, $908.79 and $234.44', () => {
    expect(scenarios.length).toBe(3)
    for (const s of scenarios) expect(s.total_sell_amount).toBe(25000)
    expect(scenarios[0].est_net_tax).toBe(64.85)
    expect(scenarios[1].est_net_tax).toBe(908.79)
    expect(scenarios[2].est_net_tax).toBe(234.44)
  })

  test('each one\'s sentence: the tax, what the losses offset, and the class furthest from its target', () => {
    expect(scenarios.map(s => s.tradeoff_summary).join('\n')).toBe([
      'Net tax $64.85. $1,052.12 of harvested losses offset part of the gains. Stocks end 2.7% above the 55% target, closer to it than now.',
      'Net tax $908.79. No losses offset the gains. Stocks end 1.5% above the 55% target, closer to it than now.',
      'Net tax $234.44. $345.49 of harvested losses offset part of the gains. Stocks end 2.7% above the 55% target, closer to it than now.',
    ].join('\n'))
  })

  test('the sentence says only what is so: losses alone, losses over the gains, and an IRA, where nothing is offset', () => {
    const said = (account: string, funds: FundByHand[]) => {
      const r = sellByHand(portfolio, account, funds, RATES)
      return buildScenarioFromFundResults(r.fund_results, portfolio, RATES, r.allocation_impact, account)!.tradeoff_summary
    }
    const bond: FundByHand = { fund_id: 'SBF02', method: 'MinTax', sell_amount: 10000 }
    expect(said('taxable', [bond]).startsWith('Net tax $0.00. $1,052.12 of harvested losses, with no gains to offset. Stocks end ')).toBe(true)
    expect(said('taxable', [bond, { fund_id: 'SGF01', method: 'MinTax', sell_amount: 1000 }]).includes('$1,052.12 of harvested losses offset all of the gains.')).toBe(true)
    expect(/loss|gain/.test(said('traditional-ira', [{ fund_id: 'STF05', method: 'MinTax', sell_amount: 25000 }]))).toBe(false)
  })

  test('an order made from a scenario has the scenario\'s own figures', () => {
    const figures = orderFigures(saleFromScenario(scenarios[1], portfolio), portfolio, RATES)
    expect(figures.est_net_tax).toBe(908.79)
    expect(figures.lt_capital_gains).toBe(6058.6)
    expect(figures.account.account_id).toBe('taxable')
  })
})

describe('the target', () => {
  const portfolio = testPortfolio()

  test('a new stocks target keeps the old split between US and international', () => {
    const t = withTarget(portfolio, 60, 30, 10, '2026-04-11').target_allocation!
    expect(t.domestic_equity_pct).toBe(43.6)
    expect(t.international_equity_pct).toBe(16.4)
    expect(t.domestic_bonds_pct).toBe(30)
    expect(t.source).toBe('user_set')
    expect(portfolio.target_allocation!.domestic_equity_pct).toBe(40)
  })

  test('toward or away, by the distance from the target and not by the sign', () => {
    expect(direction(57.77, 57.71, 55)).toBe('toward')
    expect(direction(32.53, 32.31, 35)).toBe('away')
    expect(direction(50, 50, 55)).toBe('neutral')
    expect(direction(50, 51, undefined)).toBe('neutral')
  })

  test('the $25,000.00 sale: stocks toward, bonds away; the bond fund\'s own row away too', () => {
    const rec = recommend(portfolio, 25000)
    const impact = saleImpact(rec.allocation_impact, portfolio)
    expect(impact.stocks.direction).toBe('toward')
    expect(impact.bonds.direction).toBe('away')
    expect(impact.stocks.gap).toBe(-2.71)
    expect(impact.bonds.gap).toBe(2.69)
    const [growth, bond] = rec.fund_results.map(fr => fundImpact(fr, portfolio))
    expect(growth.label).toBe('US equity')
    expect(growth.direction).toBe('toward')
    expect(bond.label).toBe('Bonds')
    expect(bond.direction).toBe('away')
  })
})

describe('the plain sentences', () => {
  const portfolio = testPortfolio()
  const rec = recommend(portfolio, 25000)

  test('one fund\'s row, with the whole sale\'s tax', () => {
    expect(plainSummary([rec.fund_results[0]], { portfolio, accountType: 'taxable_brokerage', estNetTax: rec.est_net_tax }))
      .toBe('Selling $15,000.00 of Sample Growth Fund (US equity) via MinTax, realizing a gain of $1,322.31. Estimated net tax across this transaction: $64.85.')
  })

  test('the order, once submitted: every fund, in the past', () => {
    expect(plainSummary(rec.fund_results, { portfolio, accountType: 'taxable_brokerage', estNetTax: rec.est_net_tax, past: true }))
      .toBe('Sold $15,000.00 of Sample Growth Fund (US equity) via MinTax, realizing a gain of $1,322.31. Sold $10,000.00 of Sample Bond Fund (domestic bonds) via MinTax, realizing a loss of $1,052.12. Estimated net tax across this transaction: $64.85.')
  })
})
