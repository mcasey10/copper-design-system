/**
 * The three scenarios Scenario Analysis starts with: three ways to raise the same $25,000.00 from the sample's taxable
 * account. Only the funds, amounts, methods and lots are written here; the engine works out every figure.
 *   1. The recommendation, Tax-first.
 *   2. Stocks only, lots chosen by hand: no short-term gain, the most tax, the mix closest to the target.
 *   3. Stocks and reserves, both by MinTax: the reserves' loss offsets part of the gain.
 */

import type { ManualConfiguration, Portfolio, Recommendation, SavedScenario, TaxAssumptionSet } from './types'
import { runOptimization } from './index'
import { sellByHand, type FundByHand } from './manual'
import { buildScenarioFromFundResults, buildScenarioFromRecommendation } from './scenario-builder'

const ACCOUNT = 'taxable'
const AMOUNT = 25000

const STOCKS_ONLY: FundByHand[] = [
  // The two newest long-term lots: all 75 shares of one, and the rest of $15,000.00 from the other
  { fund_id: 'SGF01', method: 'SpecID', sell_amount: 15000, lots: { 'T-SGF01-07': 75, 'T-SGF01-06': 4110 / 145.2 } },
  { fund_id: 'SIF03', method: 'SpecID', sell_amount: 10000, lots: { 'T-SIF03-06': 10000 / 38.75 } },
]
const WITH_RESERVES: FundByHand[] = [
  { fund_id: 'SGF01', method: 'MinTax', sell_amount: 15000 },
  { fund_id: 'SRF04', method: 'MinTax', sell_amount: 10000 },
]

export function sampleScenarios(portfolio: Portfolio, rates: Pick<TaxAssumptionSet, 'st_rate' | 'lt_rate'>): SavedScenario[] {
  const rec = runOptimization({
    portfolio, targetSaleAmount: AMOUNT, activeAccountId: ACCOUNT, mode: 'automated', optimizationPriority: 'tax-first', activeTaxRates: rates,
  }) as Recommendation
  const byHand = (funds: FundByHand[]) => {
    const config: ManualConfiguration = sellByHand(portfolio, ACCOUNT, funds, rates)
    return buildScenarioFromFundResults(config.fund_results, portfolio, rates, config.allocation_impact, ACCOUNT)
  }
  return [buildScenarioFromRecommendation(rec, portfolio, rates, ACCOUNT), byHand(STOCKS_ONLY), byHand(WITH_RESERVES)]
    .filter((s): s is SavedScenario => s !== null)
    .map((s, i) => ({ ...s, scenario_id: `sc-${i + 1}`, scenario_name: `Scenario ${i + 1}` }))
}
