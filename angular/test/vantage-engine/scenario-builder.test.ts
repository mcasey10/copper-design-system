/**
 * A scenario saved from manual mode: its tax comes from the engine's own computeNetTax(), for each type of account.
 * Every case is a real call to the engine on the sample portfolio, never results written by hand. Run at the root with
 * `npm run test:engine`.
 *
 * The traditional IRA holds SBF02 and STF05; the Roth IRA holds SXF06 only; the taxable account holds
 * SGF01, SIF03, SRF04 and SBF02.
 */

import { describe, test } from 'node:test'
import { expect } from './expect'
import { testPortfolio } from './test-portfolio'
import { runOptimization, type ManualSelections } from '../../src/examples/vantage/engine/index'
import { buildScenarioFromFundResults } from '../../src/examples/vantage/engine/scenario-builder'
import type { ManualConfiguration } from '../../src/examples/vantage/engine/types'

const portfolio = testPortfolio()
const TAX_RATES = { st_rate: 0.24, lt_rate: 0.15 }
const TAXABLE = 'taxable'
const TRAD_IRA = 'traditional-ira'
const ROTH_IRA = 'roth-ira'

function manualRun(accountId: string, targetSaleAmount: number, selections: ManualSelections): ManualConfiguration {
  return runOptimization({
    portfolio, targetSaleAmount, activeAccountId: accountId, mode: 'manual',
    optimizationPriority: 'tax-first', activeTaxRates: TAX_RATES, manualSelections: selections,
  }) as ManualConfiguration
}

describe('buildScenarioFromFundResults — Traditional IRA single-fund', () => {
  const config = manualRun(TRAD_IRA, 8000, { fund_selections: [{ fund_id: 'STF05', accounting_method: 'MinTax', sell_amount: 8000 }] })
  const scenario = buildScenarioFromFundResults(config.fund_results, portfolio, TAX_RATES, config.allocation_impact, TRAD_IRA)

  test('est_net_tax = total withdrawn × st_rate ($8,000 × 24% = $1,920), not netted against gain/loss', () => {
    expect(scenario).not.toBeNull()
    expect(scenario!.est_net_tax).toBeCloseTo(1920, 2)
  })

  test('per-fund est_tax_gross is the not-applicable sentinel, not $0', () => {
    for (const fs of scenario!.fund_selections) {
      expect(fs.est_tax_gross).toBe('not_applicable')
    }
  })
})

describe('buildScenarioFromFundResults — Traditional IRA multi-fund sums the TOTAL withdrawal, not per-fund', () => {
  // SBF02 $5,000 and STF05 $6,000: two funds from one account. Adding the funds'
  // own tax figures, which don't exist in an IRA, would give $0, not $2,640.
  const config = manualRun(TRAD_IRA, 11000, { fund_selections: [
    { fund_id: 'SBF02', accounting_method: 'MinTax', sell_amount: 5000 },
    { fund_id: 'STF05', accounting_method: 'MinTax', sell_amount: 6000 },
  ] })
  const scenario = buildScenarioFromFundResults(config.fund_results, portfolio, TAX_RATES, config.allocation_impact, TRAD_IRA)

  test('both funds are genuinely present in this fixture', () => {
    expect(scenario!.fund_selections.length).toBe(2)
  })

  test('est_net_tax = SUM of both funds\' sell_amount × st_rate ($11,000 × 24% = $2,640)', () => {
    expect(scenario!.total_sell_amount).toBeCloseTo(11000, 1)
    expect(scenario!.est_net_tax).toBeCloseTo(2640, 2)
  })
})

describe('buildScenarioFromFundResults — Roth IRA regression, still exactly $0', () => {
  const config = manualRun(ROTH_IRA, 5000, { fund_selections: [{ fund_id: 'SXF06', accounting_method: 'MinTax', sell_amount: 5000 }] })
  const scenario = buildScenarioFromFundResults(config.fund_results, portfolio, TAX_RATES, config.allocation_impact, ROTH_IRA)

  test('est_net_tax is exactly 0', () => {
    expect(scenario!.est_net_tax).toBe(0)
  })

  test('per-fund est_tax_gross is the not-applicable sentinel, not $0', () => {
    for (const fs of scenario!.fund_selections) {
      expect(fs.est_tax_gross).toBe('not_applicable')
    }
  })
})

describe('buildScenarioFromFundResults — taxable brokerage regression, unaffected by the computeNetTax() consolidation', () => {
  // $5,000 of SGF01 by MinTax: a gain only, taxed $105.78
  const config = manualRun(TAXABLE, 5000, { fund_selections: [{ fund_id: 'SGF01', accounting_method: 'MinTax', sell_amount: 5000 }] })
  const scenario = buildScenarioFromFundResults(config.fund_results, portfolio, TAX_RATES, config.allocation_impact, TAXABLE)

  test('est_net_tax still computes via ST/LT netting, unchanged ($105.78)', () => {
    expect(scenario!.est_net_tax).toBeCloseTo(105.78, 2)
  })

  test('per-fund est_tax_gross remains a real number for taxable brokerage', () => {
    for (const fs of scenario!.fund_selections) {
      expect(typeof fs.est_tax_gross).toBe('number')
    }
  })
})
