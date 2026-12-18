/**
 * The "Breakdown" panel's lines: the netting is shown only when something is netted (two or more funds with an amount,
 * of different signs), otherwise the net figure alone; and the lines agree with the engine's own total, from a real
 * computeNetTaxBreakdown() result. Run at the root with `npm run test:engine`.
 */

import { describe, test } from 'node:test'
import { expect } from './expect'
import { formatNettingEquation, formatNetGainLine, formatTaxLine, formatEffectiveRate, buildTaxBreakdownDisplay } from '../../src/examples/vantage/engine/tax-breakdown-display'
import { computeNetTaxBreakdown } from '../../src/examples/vantage/engine/index'

const RATES = { st_rate: 0.24, lt_rate: 0.15 }

describe('formatNettingEquation — when to show the arithmetic vs. just the net number', () => {
  test('single contributing fund: no equation', () => {
    expect(formatNettingEquation([645.81])).toBeNull()
  })

  test('zero contributing funds (all zero): no equation', () => {
    expect(formatNettingEquation([0, 0])).toBeNull()
  })

  test('two funds, same sign (both positive): no equation — no real netting story', () => {
    expect(formatNettingEquation([645.81, 483.69])).toBeNull()
  })

  test('two funds, same sign (both negative): no equation', () => {
    expect(formatNettingEquation([-200, -300])).toBeNull()
  })

  test('two funds, mixed sign: the exact task-given example', () => {
    expect(formatNettingEquation([645.81, -483.69])).toBe('$645.81 − $483.69 = +$162.12')
  })

  test('mixed sign, negative net: leading term positive, trailing negative term outweighs it', () => {
    expect(formatNettingEquation([100, -250])).toBe('$100.00 − $250.00 = −$150.00')
  })

  test('mixed sign, first term negative: leading minus sign on the first term', () => {
    expect(formatNettingEquation([-645.81, 483.69])).toBe('−$645.81 + $483.69 = −$162.12')
  })

  test('three funds, mixed sign: all three terms shown in order', () => {
    expect(formatNettingEquation([200, 300, -100])).toBe('$200.00 + $300.00 − $100.00 = +$400.00')
  })

  test('a zero-amount fund is excluded from the equation entirely, not shown as "+$0.00"', () => {
    // Three funds sold, two with an amount in this term: only those two are shown
    expect(formatNettingEquation([500, 0, -200])).toBe('$500.00 − $200.00 = +$300.00')
  })
})

describe('formatNetGainLine — the actual row value, falling back correctly', () => {
  test('no netting story: plain signed net', () => {
    expect(formatNetGainLine([645.81, 483.69])).toBe('+$1,129.50')
  })

  test('netting story: full equation', () => {
    expect(formatNetGainLine([645.81, -483.69])).toBe('$645.81 − $483.69 = +$162.12')
  })

  test('all zero: plain $0.00', () => {
    expect(formatNetGainLine([0, 0])).toBe('$0.00')
  })
})

describe('formatTaxLine and formatEffectiveRate', () => {
  test('formatTaxLine renders "{amount} × {rate}% = {tax}"', () => {
    expect(formatTaxLine(645.81, 0.24, 154.99)).toBe('$645.81 × 24% = $154.99')
  })

  test('formatEffectiveRate divides tax by sale total, 2 decimal places', () => {
    expect(formatEffectiveRate(110.21, 25000)).toBe('0.44%')
  })

  test('formatEffectiveRate returns 0.00% for a zero sale total rather than dividing by zero', () => {
    expect(formatEffectiveRate(0, 0)).toBe('0.00%')
  })
})

describe('buildTaxBreakdownDisplay — end-to-end against real computeNetTaxBreakdown() output', () => {
  test('taxable brokerage, mixed multi-fund: every displayed number traces back to the real breakdown, not a re-derived one', () => {
    const funds = [
      { est_st_gain_loss: 645.81, est_lt_gain_loss: 0, sell_amount: 15000 },
      { est_st_gain_loss: -483.69, est_lt_gain_loss: -1057, sell_amount: 10000 },
    ]
    const breakdown = computeNetTaxBreakdown(funds, 'taxable_brokerage', RATES)
    const display = buildTaxBreakdownDisplay('taxable_brokerage', funds, breakdown, RATES, 25000, 'unused')
    if (display.kind !== 'taxable_brokerage') throw new Error('expected taxable_brokerage')
    expect(display.netSTLine).toBe('$645.81 − $483.69 = +$162.12') // two funds, mixed sign
    expect(display.netLTLine).toBe('−$1,057.00') // one fund, no netting
    // The two terms offset each other, so the line between them and the tax
    // shows that netting too
    expect(display.netTaxableGainLine).toBe(`${formatNettingEquation([breakdown.netSTGain, breakdown.netLTGain])}`)
    expect(display.netTaxableGainLine).toBe('$162.12 − $1,057.00 = −$894.88')
    expect(display.totalLine).toBe(`$${breakdown.total.toFixed(2)}`)
    // The two tax lines add up to the total
    expect(breakdown.stTax + breakdown.ltTax).toBeCloseTo(breakdown.total, 2)
  })

  test('traditional IRA: single-line tax equation uses the real totalWithdrawal and total', () => {
    const funds = [{ est_st_gain_loss: -50, est_lt_gain_loss: 900, sell_amount: 10000 }]
    const breakdown = computeNetTaxBreakdown(funds, 'traditional_IRA', RATES)
    const display = buildTaxBreakdownDisplay('traditional_IRA', funds, breakdown, RATES, 10000, 'unused')
    if (display.kind !== 'traditional_IRA') throw new Error('expected traditional_IRA')
    expect(display.taxLine).toBe('$10,000.00 × 24% = $2,400.00')
  })

  test('roth IRA: no numeric equation at all, just the supplied reasoning note passed through verbatim', () => {
    const funds = [{ est_st_gain_loss: 3000, est_lt_gain_loss: 2000, sell_amount: 20000 }]
    const breakdown = computeNetTaxBreakdown(funds, 'roth_IRA', RATES)
    const display = buildTaxBreakdownDisplay('roth_IRA', funds, breakdown, RATES, 20000, 'Investor is 73 — qualified distribution.')
    if (display.kind !== 'roth_IRA') throw new Error('expected roth_IRA')
    expect(display.note).toBe('Investor is 73 — qualified distribution.')
  })

  test('cross-category netting case: the displayed ST tax line correctly shows $0, not a negative naive figure', () => {
    // The same case as in engine.test.ts: an ST loss absorbed whole by a larger
    // LT gain. Nothing is taxed at the ST rate, so its line reads
    // "$0.00 × 24% = $0.00", never the -$500 loss times the rate.
    const funds = [
      { est_st_gain_loss: -500, est_lt_gain_loss: 0, sell_amount: 4000 },
      { est_st_gain_loss: 0, est_lt_gain_loss: 1000, sell_amount: 6000 },
    ]
    const breakdown = computeNetTaxBreakdown(funds, 'taxable_brokerage', RATES)
    const display = buildTaxBreakdownDisplay('taxable_brokerage', funds, breakdown, RATES, 10000, 'unused')
    if (display.kind !== 'taxable_brokerage') throw new Error('expected taxable_brokerage')
    expect(display.netSTLine).toBe('−$500.00') // the net loss, for information
    // −$500 ST and +$1,000 LT net to +$500, the amount the LT tax line taxes
    expect(display.netTaxableGainLine).toBe('−$500.00 + $1,000.00 = +$500.00')
    expect(display.stTaxLine).toBe('$0.00 × 24% = $0.00') // the amount taxed at the ST rate
    expect(display.ltTaxLine).toBe('$500.00 × 15% = $75.00')
    expect(display.totalLine).toBe('$75.00')
  })
})
