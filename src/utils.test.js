import { describe, expect, it } from "vitest";
import { formatCurrency, getSpent, getBudgetPercent } from "./utils.js";

describe("TripMate helper functions", () => {
  it("adds all trip expenses", () => {
    const trip = { expenses: [{ amount: 100 }, { amount: 250 }] };
    expect(getSpent(trip)).toBe(350);
  });

  it("calculates the percentage of budget used", () => {
    const trip = { budget: 1000, expenses: [{ amount: 250 }] };
    expect(getBudgetPercent(trip)).toBe(25);
  });

  it("does not return more than 100 percent", () => {
    const trip = { budget: 100, expenses: [{ amount: 150 }] };
    expect(getBudgetPercent(trip)).toBe(100);
  });

  it("formats amounts as Indian rupees", () => {
    expect(formatCurrency(1200)).toContain("1,200");
  });
});
