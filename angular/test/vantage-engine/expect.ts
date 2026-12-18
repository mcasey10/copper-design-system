// The assertions the engine's tests use, on Node's own assert, so the tests need no test library: expect(value).toBe(…)
// and the rest, each with the meaning it has in Vitest and Jest, which the tests were written for. toBe compares with
// Object.is; toBeCloseTo(n, digits) passes within half a unit of the last digit.
import assert from "node:assert/strict";

const show = (x: unknown) => (typeof x === "string" ? JSON.stringify(x) : String(x));

function matchers(value: unknown, not: boolean) {
  const check = (ok: boolean, what: string) => assert.ok(ok !== not, `expected ${show(value)} ${not ? "not " : ""}${what}`);
  const number = () => {
    assert.equal(typeof value, "number", `expected a number, got ${show(value)}`);
    return value as number;
  };
  return {
    toBe: (want: unknown) => check(Object.is(value, want), `to be ${show(want)}`),
    toBeNull: () => check(value === null, "to be null"),
    toBeDefined: () => check(value !== undefined, "to be defined"),
    toBeGreaterThan: (n: number) => check(number() > n, `to be greater than ${n}`),
    toBeGreaterThanOrEqual: (n: number) => check(number() >= n, `to be at least ${n}`),
    toBeLessThan: (n: number) => check(number() < n, `to be less than ${n}`),
    toBeLessThanOrEqual: (n: number) => check(number() <= n, `to be at most ${n}`),
    toBeCloseTo: (n: number, digits = 2) => check(Math.abs(number() - n) < 10 ** -digits / 2, `to be within ${10 ** -digits / 2} of ${n}`),
    toThrow: () => {
      let threw = false;
      try {
        (value as () => unknown)();
      } catch {
        threw = true;
      }
      check(threw, "to throw");
    },
  };
}

export const expect = (value: unknown) => ({ ...matchers(value, false), not: matchers(value, true) });
