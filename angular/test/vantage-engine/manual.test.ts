/**
 * A sale built by hand: starting from the recommendation, another account, each method, lots chosen one by one, and Lot
 * detail's totals. The figures expected are the ones the earlier version of the product showed for the same entries.
 */

import { describe, test } from 'node:test'
import { expect } from './expect'
import { testPortfolio } from './test-portfolio'
import { computeNetTax, runOptimization } from '../../src/examples/vantage/engine/index'
import {
  canChooseLots, fromAccountingMethod, fundsWithoutLots, gainPerShare, lotTotals, lotsToStartFrom, methodLabel, moveToAccount, sellByHand,
  startFromRecommendation, toAccountingMethod, type FundByHand,
} from '../../src/examples/vantage/engine/manual'
import type { CostBasisMethod, Recommendation } from '../../src/examples/vantage/engine/types'

const RATES = { st_rate: 0.24, lt_rate: 0.15 }
const portfolio = testPortfolio()
const rec = runOptimization({ portfolio, targetSaleAmount: 25000, activeAccountId: 'taxable', mode: 'automated', optimizationPriority: 'tax-first', activeTaxRates: RATES }) as Recommendation
const start = startFromRecommendation(rec)
const tax = (funds: FundByHand[], account = 'taxable') => computeNetTax(sellByHand(portfolio, account, funds, RATES).fund_results, portfolio.accounts.find(a => a.account_id === account)!.account_type, RATES)

describe('starting Manual from the recommendation', () => {
  test('the same funds and amounts give the same tax', () => {
    expect(start.map(f => `${f.fund_id} ${f.method} ${f.sell_amount}`).join('; ')).toBe('SGF01 MinTax 15000; SBF02 MinTax 10000')
    expect(tax(start)).toBe(64.85)
  })

  test('nothing to sell: no results, no error', () => {
    expect(sellByHand(portfolio, 'taxable', [], RATES).fund_results.length).toBe(0)
    expect(sellByHand(portfolio, 'taxable', [{ fund_id: 'SGF01', method: 'MinTax', sell_amount: 0 }], RATES).fund_results.length).toBe(0)
  })

  test('another account: the same total from its own funds', () => {
    const moved = moveToAccount(portfolio, 'traditional-ira', 25000, 'tax-first', RATES)
    expect(moved.map(f => `${f.fund_id} ${f.sell_amount}`).join('; ')).toBe('STF05 25000')
    expect(tax(moved, 'traditional-ira')).toBe(6000)
    expect(moveToAccount(portfolio, 'roth-ira', 0, 'tax-first', RATES).length).toBe(0)
  })
})

describe('the methods', () => {
  test('average cost and first in, first out on the growth fund, with the bond fund beside it', () => {
    const by = (method: CostBasisMethod) => tax([{ ...start[0], method }, start[1]])
    expect(by('AvgCost')).toBe(1009.52)
    expect(by('FIFO')).toBe(1546.73)
  })

  test('average cost\'s one line: 103.306 shares, $75.33 a share', () => {
    const totals = lotTotals(sellByHand(portfolio, 'taxable', [{ ...start[0], method: 'AvgCost' }], RATES).fund_results[0])
    expect(totals.shares).toBeCloseTo(103.306, 3)
    expect(totals.cost).toBe(7217.75)
    expect(totals.gain_loss_per_share).toBe(75.33)
  })

  test('each name and the engine\'s own, both ways', () => {
    for (const m of ['MinTax', 'HIFO', 'FIFO', 'SpecID', 'AvgCost'] as const) expect(fromAccountingMethod(toAccountingMethod(m))).toBe(m)
    expect(methodLabel('specific_lot_identification')).toBe('Spec ID')
  })

  test('lots can be chosen in the taxable account and the Roth IRA, not in the traditional IRA', () => {
    expect(portfolio.accounts.map(a => a.holdings.every(canChooseLots)).join()).toBe('true,false,true')
  })
})

describe('lots chosen by hand', () => {
  const first = sellByHand(portfolio, 'taxable', start, RATES)
  const lots = lotsToStartFrom(first.fund_results[0])
  const byHand = (more: Record<string, number>): FundByHand[] => [{ fund_id: 'SGF01', method: 'SpecID', sell_amount: 15000, lots: { ...lots, ...more } }, start[1]]

  test('SpecID starts from the last method\'s lots, and nothing changes', () => {
    expect(Object.keys(lots).join()).toBe('T-SGF01-08')
    expect(gainPerShare(portfolio.accounts[0].holdings[0].lots[7])).toBe(12.8)
    expect(tax(byHand({}))).toBe(64.85)
  })

  test('50 shares of a second lot: the sale, its totals and its tax follow', () => {
    const r = sellByHand(portfolio, 'taxable', byHand({ 'T-SGF01-07': 50 }), RATES)
    const totals = lotTotals(r.fund_results[0])
    expect(totals.shares).toBeCloseTo(153.306, 3)
    expect(totals.cost).toBe(19546.19)
    expect(totals.gain_loss).toBe(2713.81)
    expect(totals.proceeds).toBe(22260)
    expect(r.total_sell_amount).toBe(32260)
    expect(computeNetTax(r.fund_results, 'taxable_brokerage', RATES)).toBe(368.26)
  })

  test('all of a third lot', () => {
    expect(tax(byHand({ 'T-SGF01-07': 50, 'T-SGF01-06': 100 }))).toBe(893.26)
  })

  test('no lot chosen yet: that fund is named, and the rest of the sale stays', () => {
    const none: FundByHand[] = [{ fund_id: 'SGF01', method: 'SpecID', sell_amount: 15000, lots: { 'T-SGF01-08': 0 } }, start[1]]
    expect(fundsWithoutLots(none).join()).toBe('SGF01')
    expect(sellByHand(portfolio, 'taxable', none, RATES).fund_results.map(f => f.fund_id).join()).toBe('SBF02')
  })
})
