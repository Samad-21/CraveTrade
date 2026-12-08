import { describe, it, expect } from "vitest";
import { bodyRatio, recoveryGain, expectancy } from "../src/lib/formulas";

describe("educational formulas", () => {
  it("calculates candle body ratio", () => expect(bodyRatio(100, 107, 110, 90)).toBe(35));
  it("handles zero range", () => expect(bodyRatio(100,100,100,100)).toBe(0));
  it("calculates recovery gain", () => expect(recoveryGain(0.20)).toBeCloseTo(0.25));
  it("rejects invalid drawdown", () => expect(() => recoveryGain(1)).toThrow());
  it("calculates hypothetical expectancy", () => expect(expectancy(0.4,2,1)).toBeCloseTo(0.2));
});
