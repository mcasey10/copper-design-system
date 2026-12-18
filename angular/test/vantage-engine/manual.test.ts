/**
 * A sale built by hand: starting from the recommendation, another account, each method, lots chosen one by one, and Lot
 * detail's totals. The figures expected are the ones the earlier version of the product showed for the same entries.
 */

import { describe, test } from 'node:test'
import { expect } from './expect'
import { testPortfolio } from './test-portfolio'
import { computeNetTax, runOptimization } from '../../src/examples/vantage/engine/index'
import {
  canChooseLots, fromAccountingMethod, fundsWithoutLots, gainPerShare, lotTotals, lotsToStartFrom, methodLabel, moveToAccount, savingByWaiting,
  sellByHand, startFromRecommendation, toAccountingMethod, type FundByHand,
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

describe('what waiting would save on the shares sold', () => {
  // The data file marks two lots: 172 shares of the growth fund, at a gain of $14.67 each, and 400 of the international
  // fund's, at $1.55
  const taxable = portfolio.accounts[0]
  const saving = (fund: FundByHand, rates = RATES, p = portfolio) => {
    const account = p.accounts[0]
    return savingByWaiting(sellByHand(p, 'taxable', [fund], rates).fund_results[0], account.holdings.find(h => h.fund_id === fund.fund_id)!, account.account_type, rates)
  }
  const lots = (fund_id: string, chosen: Record<string, number>): FundByHand => ({ fund_id, method: 'SpecID', sell_amount: 0, lots: chosen })
  const said = (s: ReturnType<typeof savingByWaiting>) => `${s.total}: ${s.lots.map(l => `${l.lot_id} ${l.saving}`).join('; ') || 'nothing'}`

  test('the first sale takes nothing from a marked lot: nothing to say', () => {
    expect(said(saving(start[0]))).toBe('0: nothing')
  })

  test('the whole of a marked lot: the saving the data file gives, and the lot\'s own days', () => {
    expect(said(saving(lots('SGF01', { 'T-SGF01-09': 172 })))).toBe('227.09: T-SGF01-09 227.09')
    const marked = taxable.holdings.flatMap(h => h.lots.filter(l => l.wait_and_save_flag).map(l => ({ h, l })))
    expect(marked.map(({ l }) => l.lot_id).join()).toBe('T-SGF01-09,T-SIF03-07')
    for (const { h, l } of marked) {
      const all = saving(lots(h.fund_id, { [l.lot_id]: l.shares }))
      expect(all.total).toBe(l.wait_and_save_detail!.estimated_tax_savings_by_waiting)
      expect(all.lots[0].days).toBe(l.days_to_lt_conversion)
    }
  })

  test('part of it: only the shares sold count, whatever else the fund sells', () => {
    expect(saving(lots('SGF01', { 'T-SGF01-09': 100 })).total).toBe(132.03) // 100 × 14.67 × 9%
    expect(said(saving(lots('SGF01', { 'T-SGF01-08': 50, 'T-SGF01-09': 10 })))).toBe('13.2: T-SGF01-09 13.2')
  })

  test('the shares a method takes count too: $30,000 by MinTax takes the 08 lot whole, then 56.612 of the 09', () => {
    const r = sellByHand(portfolio, 'taxable', [{ fund_id: 'SGF01', method: 'MinTax', sell_amount: 30000 }], RATES).fund_results[0]
    expect(r.lots_sold.map(l => `${l.lot_id} ${l.shares_to_sell.toFixed(3)}`).join('; ')).toBe('T-SGF01-08 150.000; T-SGF01-09 56.612')
    expect(saving({ fund_id: 'SGF01', method: 'MinTax', sell_amount: 30000 }).total).toBe(74.74) // 56.612 × 14.67 × 9%
  })

  test('it follows the tax bracket', () => {
    expect(saving(lots('SGF01', { 'T-SGF01-09': 172 }), { st_rate: 0.32, lt_rate: 0.15 }).total).toBe(428.95) // 17%
  })

  test('average cost chooses no lots; an IRA has no such saving; nor has a lot without a gain', () => {
    expect(said(saving({ fund_id: 'SGF01', method: 'AvgCost', sell_amount: 231884.4 }))).toBe('0: nothing')
    const growth = taxable.holdings[0]
    const all = sellByHand(portfolio, 'taxable', [lots('SGF01', { 'T-SGF01-09': 172 })], RATES).fund_results[0]
    for (const ira of ['traditional_IRA', 'roth_IRA'] as const) expect(said(savingByWaiting(all, growth, ira, RATES))).toBe('0: nothing')
    const flat = { lots: growth.lots.map(l => ({ ...l, cost_basis_per_share: l.current_nav })) }
    expect(said(savingByWaiting(all, flat, 'taxable_brokerage', RATES))).toBe('0: nothing')
  })
})
