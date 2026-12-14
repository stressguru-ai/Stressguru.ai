import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import PlanPrice from "../client/src/components/PlanPrice";
import {
  additionalSessionCents, additionalSessionSavingsCents, formatMoney,
  freePlan, getMonthlyCostCents, getPlanPricing, paidPlans, referenceSessionCents,
} from "../shared/pricing";

const cases = [
  { id: "essential", name: "Essential", sessions: 2, monthly: 1999, annual: 19999, monthlySaving: 1001, annualSaving: 16001, billingSaving: 3989, billingMonthly: "$3.32", annualMonthly: "$16.67" },
  { id: "prevention", name: "Prevention", sessions: 5, monthly: 4999, annual: 49999, monthlySaving: 2501, annualSaving: 40001, billingSaving: 9989, billingMonthly: "$8.32", annualMonthly: "$41.67" },
  { id: "premium", name: "Premium", sessions: 20, monthly: 19999, annual: 199999, monthlySaving: 10001, annualSaving: 160001, billingSaving: 39989, billingMonthly: "$33.32", annualMonthly: "$166.67" },
];

describe("approved StressGuru pricing", () => {
  it("retains the free introduction without turning the reference into a Relief purchase", () => {
    expect(freePlan).toEqual({ name: "Relief", introductorySessions: 1, sessionMinutes: 15 });
    expect(referenceSessionCents).toBe(1500);
    expect(additionalSessionCents).toBe(1299);
    expect(additionalSessionSavingsCents).toBe(201);
    expect(paidPlans.filter(plan => plan.mostPopular).map(plan => plan.name)).toEqual(["Prevention"]);
  });

  for (const expected of cases) {
    const plan = paidPlans.find(item => item.id === expected.id)!;
    it(`${expected.name}: keeps approved billed prices and exact savings in cents`, () => {
      expect(plan.name).toBe(expected.name);
      expect(plan.sessionsPerMonth).toBe(expected.sessions);
      expect(plan.monthlyCents).toBe(expected.monthly);
      expect(plan.annualCents).toBe(expected.annual);
      const pricing = getPlanPricing(plan);
      expect(pricing.annualSessions).toBe(expected.sessions * 12);
      expect(pricing.monthlyReferenceSavingsCents).toBe(expected.monthlySaving);
      expect(pricing.annualReferenceSavingsCents).toBe(expected.annualSaving);
      expect(pricing.annualBillingSavingsCents).toBe(expected.billingSaving);
      expect(pricing.annualReferenceSavingsCents).toBe(pricing.monthlyReferenceSavingsCents * 12 + pricing.annualBillingSavingsCents);
      expect(formatMoney(pricing.monthlySessionCents)).toBe("$10.00");
      expect(formatMoney(pricing.annualSessionCents)).toBe("$8.33");
      expect(formatMoney(pricing.annualMonthlyEquivalentCents)).toBe(expected.annualMonthly);
      expect(formatMoney(pricing.monthlyBillingSavingsEquivalentCents)).toBe(expected.billingMonthly);
    });

    for (const billingPeriod of ["monthly", "yearly"] as const) {
      for (const compact of [false, true]) {
        it(`${expected.name}: renders ${billingPeriod} ${compact ? "desktop" : "mobile"} amounts and separate comparisons`, () => {
          const html = renderToStaticMarkup(React.createElement(PlanPrice, { plan, billingPeriod, compact, dark: plan.id === "premium" }));
          expect(html).toContain(`data-plan-price="${expected.id}"`);
          expect(html).toContain(`data-billing="${billingPeriod}"`);
          expect(html).toContain(formatMoney(billingPeriod === "monthly" ? expected.monthly : expected.annual));
          expect(html).toContain(billingPeriod === "monthly" ? "$10.00/included session" : "$8.33/included session");
          expect(html).toContain(`Save ${formatMoney(expected.monthlySaving)}/month on monthly billing`);
          expect(html).toContain(`Save ${formatMoney(expected.annualSaving)}/year on annual billing`);
          expect(html).toContain(`${formatMoney(expected.billingSaving)}/year less than 12 monthly payments`);
          expect(html).toContain("$15.00/session reference");
          expect(html).not.toMatch(/%|two months free/i);
          if (billingPeriod === "yearly") {
            expect(html).toContain(`${expected.annualMonthly}/month equivalent, billed annually`);
          }
        });
      }
    }
  }

  it("adds only sessions above the plan allowance and never gives a partial subscription refund", () => {
    const prevention = paidPlans[1];
    expect(getMonthlyCostCents(prevention, 0)).toBe(4999);
    expect(getMonthlyCostCents(prevention, 4)).toBe(4999);
    expect(getMonthlyCostCents(prevention, 5)).toBe(4999);
    expect(getMonthlyCostCents(prevention, 6)).toBe(6298);
    expect(getMonthlyCostCents(prevention, 8)).toBe(8896);
    for (const invalid of [-1, 1.5, NaN, Infinity]) expect(() => getMonthlyCostCents(prevention, invalid)).toThrow(RangeError);
  });

  it("generates the public AI pricing summary from the same approved facts", async () => {
    const root = path.resolve(import.meta.dirname, "..");
    const fixture = await fs.mkdtemp(path.join(os.tmpdir(), "stressguru-pricing-summary-"));
    try {
      for (const directory of ["scripts", "shared", "client/src/data", "client/public", "docs/seo"])
        await fs.mkdir(path.join(fixture, directory), { recursive: true });
      await fs.copyFile(path.join(root, "scripts/generate_llms_full.py"), path.join(fixture, "scripts/generate_llms_full.py"));
      await fs.copyFile(path.join(root, "shared/plan-pricing.json"), path.join(fixture, "shared/plan-pricing.json"));
      await fs.writeFile(path.join(fixture, "client/src/data/contentPages.generated.json"), "[]\n");
      await fs.writeFile(path.join(fixture, "docs/seo/blogs.generated.json"), "[]\n");
      execFileSync("python3", [path.join(fixture, "scripts/generate_llms_full.py")], { encoding: "utf8", stdio: "pipe" });
      const summary = await fs.readFile(path.join(fixture, "client/public/llms-full.txt"), "utf8");
      for (const expected of cases) {
        for (const value of [expected.name, formatMoney(expected.monthlySaving), formatMoney(expected.annualSaving), formatMoney(expected.billingSaving)])
          expect(summary).toContain(value);
      }
      expect(summary).toContain("Relief does not sell single sessions");
      expect(summary).toContain("sessions are supplied monthly");
      expect(summary).not.toMatch(/\b(?:Reset|Balance|Thrive)\b|two months free|%/i);
    } finally {
      await fs.rm(fixture, { recursive: true, force: true });
    }
  });
});
