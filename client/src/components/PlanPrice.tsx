import React from "react";
import { formatMoney, getPlanPricing, referenceSessionCents, type BillingPeriod, type PaidPlan } from "@shared/pricing";

interface PlanPriceProps {
  plan: PaidPlan;
  billingPeriod: BillingPeriod;
  dark?: boolean;
  compact?: boolean;
}

export default function PlanPrice({ plan, billingPeriod, dark = false, compact = false }: PlanPriceProps) {
  const yearly = billingPeriod === "yearly";
  const prices = getPlanPricing(plan);
  const muted = dark ? "text-slate-300" : "text-slate-500";
  const savings = dark ? "text-[#7BDDE5]" : "text-[#007A86]";

  return (
    <div className="mb-4 space-y-2" data-plan-price={plan.id} data-billing={billingPeriod}>
      <p className={`${compact ? "text-xl" : "text-3xl"} font-bold ${dark ? "text-white" : "text-slate-900"}`}>
        {formatMoney(yearly ? plan.annualCents : plan.monthlyCents)}
        <span className={`text-sm font-normal ${muted}`}>{yearly ? "/year" : "/month"}</span>
      </p>
      <p className={`text-xs ${muted}`}>
        {yearly ? `${formatMoney(prices.annualMonthlyEquivalentCents)}/month equivalent, billed annually` : "Billed monthly"}
      </p>
      <p className={`text-sm font-semibold ${dark ? "text-white" : "text-slate-800"}`}>
        Approx. {formatMoney(yearly ? prices.annualSessionCents : prices.monthlySessionCents)}/included session
      </p>
      <div className={`border-t pt-2 text-xs leading-relaxed space-y-1 ${dark ? "border-slate-700" : "border-slate-200"}`}>
        <p className={muted}>Savings vs. {formatMoney(referenceSessionCents)}/session reference:</p>
        <p className={`font-semibold ${savings}`}>Save {formatMoney(prices.monthlyReferenceSavingsCents)}/month on monthly billing</p>
        <p className={`font-semibold ${savings}`}>Save {formatMoney(prices.annualReferenceSavingsCents)}/year on annual billing</p>
        <p className={muted}>Separately, annual billing costs {formatMoney(prices.annualBillingSavingsCents)}/year less than 12 monthly payments ({formatMoney(prices.monthlyBillingSavingsEquivalentCents)}/month equivalent).</p>
      </div>
    </div>
  );
}
