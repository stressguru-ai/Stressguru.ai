import pricing from "./plan-pricing.json";

export type PaidPlan = (typeof pricing.paidPlans)[number];
export type BillingPeriod = "monthly" | "yearly";
export const paidPlans = pricing.paidPlans;
export const freePlan = pricing.freePlan;
export const paidSessionMinutes = pricing.paidSessionMinutes;
export const referenceSessionCents = pricing.referenceSessionCents;
export const additionalSessionCents = pricing.additionalSessionCents;
export const additionalSessionSavingsCents = referenceSessionCents - additionalSessionCents;

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: pricing.currency,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Billed amounts and savings stay in integer cents. Round averages only for display.
export function formatMoney(cents: number): string {
  return dollars.format(cents / 100);
}

export function getPlanPricing(plan: PaidPlan) {
  const annualSessions = plan.sessionsPerMonth * 12;
  const monthlyReferenceCents = referenceSessionCents * plan.sessionsPerMonth;
  const annualReferenceCents = referenceSessionCents * annualSessions;
  const annualBillingSavingsCents = plan.monthlyCents * 12 - plan.annualCents;
  return {
    annualSessions,
    monthlySessionCents: plan.monthlyCents / plan.sessionsPerMonth,
    annualSessionCents: plan.annualCents / annualSessions,
    annualMonthlyEquivalentCents: plan.annualCents / 12,
    monthlyReferenceCents,
    annualReferenceCents,
    monthlyReferenceSavingsCents: monthlyReferenceCents - plan.monthlyCents,
    annualReferenceSavingsCents: annualReferenceCents - plan.annualCents,
    annualBillingSavingsCents,
    monthlyBillingSavingsEquivalentCents: annualBillingSavingsCents / 12,
  };
}

export function getMonthlyCostCents(plan: PaidPlan, sessions: number): number {
  if (!Number.isSafeInteger(sessions) || sessions < 0) {
    throw new RangeError("Sessions must be a nonnegative whole number");
  }
  return plan.monthlyCents + Math.max(0, sessions - plan.sessionsPerMonth) * additionalSessionCents;
}
