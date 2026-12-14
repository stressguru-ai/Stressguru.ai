import { Button } from "@/components/ui/button";
import { Check, X, HelpCircle } from "lucide-react";
import { useState } from "react";
import SEO from "@/components/SEO";
import PlanWizard from "@/components/PlanWizard";
import PromiseSection from "@/components/PromiseSection";
import FAQSection, { faqData } from "@/components/FAQSection";
import CostCalculator from "@/components/CostCalculator";
import PlanPrice from "@/components/PlanPrice";
import { additionalSessionCents, formatMoney, freePlan, paidPlans, paidSessionMinutes, type BillingPeriod } from "@shared/pricing";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const appStoreUrl = "https://apps.apple.com/us/app/stressguru-ai/id6748682052";
type FeatureValue = boolean | string;
const paidFeature = (name: string, tooltip: string) => ({ name, values: [false, true, true, true] as FeatureValue[], tooltip });
const features = [
  {
    category: "Core Features",
    items: [
      { name: "Apple Watch Connection & Notifications", values: [true, true, true, true], tooltip: "Use available Apple Watch signals as context and choose notification settings. Watch signals do not diagnose or prove stress." },
      { name: "Unlimited Anxiety Guru Access", values: [true, true, true, true], tooltip: "Choose the Anxiety Guru AI wellness persona when worry is taking up the room. This access is separate from the included Guru session allowance." },
      { name: "Guru Session Allowance", values: ["1 introductory session", ...paidPlans.map(plan => `${plan.sessionsPerMonth}/month`)], tooltip: "Relief includes one introductory Guru session, not a monthly allowance. Paid plans include the listed number each month, including with annual billing." },
      { name: "Included Guru Session Length", values: [`${freePlan.sessionMinutes} minutes`, ...paidPlans.map(() => `${paidSessionMinutes} minutes`)], tooltip: "The free introductory Guru session is 15 minutes. Included sessions on paid plans are 30 minutes each." },
    ],
  },
  {
    category: "Ongoing Session Tools",
    items: [
      paidFeature("Saved Notes, Documents & Media", "Keep the notes, documents, and media you choose to save for later reference."),
      paidFeature("Suggested Next Steps & Techniques", "Finish a session with practical ideas to consider in your own routine."),
      paidFeature("Progress Dashboard", "Review your check-ins and session activity in one place."),
      paidFeature("Conversation Context", "Return to saved context in a later AI Guru session."),
      paidFeature("Schedule or Start a Session 24/7", "Schedule a session or open one when it fits your day."),
      paidFeature(`Extra Sessions (${formatMoney(additionalSessionCents)} each)`, "Additional sessions are paid-plan add-ons. They are not available on Relief or as a standalone pay-as-you-go plan."),
    ],
  },
];

function renderValue(value: FeatureValue, accent: boolean) {
  if (typeof value === "boolean") {
    return (
      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${value ? accent ? "bg-[#7BDDE5]/20" : "bg-slate-100" : ""}`}>
        {value ? <Check aria-label="Included" className={`w-4 h-4 ${accent ? "text-[#008C99]" : "text-slate-900"}`} /> : <X aria-label="Not included" className="w-4 h-4 text-slate-300" />}
      </div>
    );
  }
  return <span className={`text-xs font-semibold text-center ${accent ? "text-[#008C99]" : "text-slate-700"}`}>{value}</span>;
}

export default function Plans() {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  return (
    <div className="min-h-screen relative bg-white overflow-x-hidden pb-24 md:pb-0">
      <SEO
        title="StressGuru Pricing: Essential, Prevention and Premium"
        description="Compare Relief, Essential, Prevention and Premium. See monthly sessions, per-session costs and annual savings. Paid plans start at $19.99 per month."
        canonicalUrl="https://stressguru.ai/plans"
        keywords={["StressGuru pricing", "AI wellness app cost", "iPhone wellness app subscription", "free wellness app", "Apple Watch wellness app"]}
        includeSoftwareApp={true}
        breadcrumbs={[{ name: "Home", url: "/" }, { name: "Plans & Pricing", url: "/plans" }]}
        faqItems={faqData.map(f => ({ question: f.question, answer: f.answer }))}
      />

      {/* HERO */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden pb-32">
        <div className="absolute inset-0 z-0">
          <img src="/images/iSOaWgmiqZJaJljJ.jpg" alt="Background" className="w-full h-full object-cover object-[75%] md:object-center" />
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="container mx-auto px-6 relative z-10 pt-40 pb-16">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-light leading-[1.1] tracking-tight text-white drop-shadow-lg">
              Keep a Pause in <br /><span className="font-bold text-[#7BDDE5]">Your Budget.</span>
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl text-white/90 leading-relaxed font-light max-w-2xl drop-shadow-md">
              Choose a session pace that leaves room for the work, sleep, and relationships you want to protect. Start with Relief free, then move up when more sessions fit your month.
            </p>
            <div className="pt-6 space-y-6">
              <div className="w-full max-w-md"><PlanWizard /></div>
              <div role="group" aria-label="Billing period" className="flex items-center gap-1 bg-white/10 backdrop-blur-md p-1.5 rounded-full border border-white/20 w-fit max-w-full">
                <button type="button" aria-pressed={billingPeriod === "monthly"} className={`font-medium transition-all duration-300 px-4 py-2.5 rounded-full text-sm ${billingPeriod === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-white hover:bg-white/10"}`} onClick={() => setBillingPeriod("monthly")}>Monthly</button>
                <button type="button" aria-pressed={billingPeriod === "yearly"} className={`font-medium transition-all duration-300 px-4 py-2.5 rounded-full flex items-center gap-2 text-sm ${billingPeriod === "yearly" ? "bg-white text-slate-900 shadow-sm" : "text-white hover:bg-white/10"}`} onClick={() => setBillingPeriod("yearly")}>
                  Yearly <span className="text-xs bg-[#7BDDE5] text-slate-900 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">Save yearly</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MOBILE: Stacked Cards */}
      <div className="lg:hidden container mx-auto px-4 -mt-8 relative z-10 mb-10 space-y-6" data-pricing-layout="mobile">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
          <h3 className="text-2xl font-bold text-slate-900 mb-1">{freePlan.name}</h3>
          <p className="text-sm text-slate-500 mb-4">A free place to start when you need a pause</p>
          <div className="text-3xl font-bold text-slate-900 mb-4">Free</div>
          <a href={appStoreUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="w-full rounded-full border-slate-300 h-11">Get Relief Free</Button>
          </a>
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-3">
            {["One introductory 15-minute Guru session", "Unlimited Anxiety Guru access", "Apple Watch connection and notifications", "Extra sessions are not available on Relief"].map(text => (
              <div key={text} className="flex items-start gap-2"><Check className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" /><span className="text-sm text-slate-700">{text}</span></div>
            ))}
          </div>
        </div>
        {paidPlans.map(plan => {
          const dark = plan.id === "premium";
          return (
            <div key={plan.id} className={`rounded-2xl shadow-xl border relative p-6 ${dark ? "bg-slate-900 border-slate-700 text-white" : plan.mostPopular ? "bg-white border-2 border-[#7BDDE5] pt-10" : "bg-white border-slate-200"}`}>
              {plan.mostPopular && <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-[#7BDDE5] text-slate-900 text-xs font-bold px-4 py-1.5 rounded-b-lg uppercase tracking-wider">Most Popular</div>}
              <h3 className={`text-2xl font-bold mb-1 ${dark ? "text-white" : "text-slate-900"}`}>{plan.name}</h3>
              <p className={`text-sm mb-4 ${dark ? "text-slate-300" : "text-slate-500"}`}>{plan.sessionsPerMonth} sessions/month, {paidSessionMinutes} minutes each</p>
              <PlanPrice plan={plan} billingPeriod={billingPeriod} dark={dark} />
              <a href={appStoreUrl} target="_blank" rel="noopener noreferrer">
                <Button variant={plan.id === "essential" ? "outline" : "default"} className={`w-full rounded-full h-auto min-h-11 whitespace-normal ${dark ? "bg-white hover:bg-slate-100 text-slate-900 font-bold" : plan.mostPopular ? "bg-[#7BDDE5] hover:bg-[#5BC8D1] text-slate-900 font-bold" : "border-slate-300"}`}>Choose {plan.name} in App Store</Button>
              </a>
              <div className={`mt-5 pt-5 border-t space-y-3 ${dark ? "border-slate-700" : "border-slate-100"}`}>
                {["Unlimited Anxiety Guru access", "Saved notes, documents, media and conversation context", "Suggested next steps and techniques", "Progress dashboard and 24/7 scheduling", `Extra sessions at ${formatMoney(additionalSessionCents)} each`].map(text => (
                  <div key={text} className="flex items-start gap-2"><Check className={`w-4 h-4 shrink-0 mt-0.5 ${dark ? "text-[#7BDDE5]" : "text-[#008C99]"}`} /><span className={`text-sm ${dark ? "text-slate-200" : "text-slate-700"}`}>{text}</span></div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* DESKTOP: 5-Column Comparison Table */}
      <div className="hidden lg:block container mx-auto max-w-6xl px-4 -mt-8 relative z-10 mb-10" data-pricing-layout="desktop">
        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200">
          <div className="grid grid-cols-5 border-b border-slate-100">
            <div className="p-6 flex items-end pb-4"><span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Features</span></div>
            <div className="p-5 pt-10 text-center border-l border-slate-100 bg-slate-50/50 flex flex-col">
              <h3 className="text-lg font-bold text-slate-900 mb-1">{freePlan.name}</h3>
              <p className="text-xs text-slate-500 mb-3">One introductory 15-minute Guru session</p>
              <div className="text-2xl font-bold text-slate-900 mb-4">Free</div>
              <p className="text-xs text-slate-500 mb-4">No extra sessions available</p>
              <a className="mt-auto" href={appStoreUrl} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="w-full rounded-full border-slate-300 h-9 text-xs">Get Relief</Button></a>
            </div>
            {paidPlans.map(plan => {
              const dark = plan.id === "premium";
              return (
                <div key={plan.id} className={`p-5 pt-10 text-center border-l border-slate-100 relative flex flex-col ${dark ? "bg-slate-900" : plan.mostPopular ? "bg-[#7BDDE5]/5" : ""}`}>
                  {plan.mostPopular && <><div className="absolute top-0 left-0 right-0 bg-[#7BDDE5] h-1.5" /><div className="absolute top-2 right-2 bg-[#7BDDE5] text-slate-900 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Most Popular</div></>}
                  <h3 className={`text-lg font-bold mb-1 ${dark ? "text-white" : "text-slate-900"}`}>{plan.name}</h3>
                  <p className={`text-xs mb-3 ${dark ? "text-slate-300" : "text-slate-500"}`}>{plan.sessionsPerMonth} sessions/month<br />{paidSessionMinutes} minutes each</p>
                  <PlanPrice plan={plan} billingPeriod={billingPeriod} dark={dark} compact />
                  <a className="mt-auto" href={appStoreUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant={plan.id === "essential" ? "outline" : "default"} className={`w-full rounded-full h-9 text-xs ${dark ? "bg-white hover:bg-slate-100 text-slate-900 font-bold" : plan.mostPopular ? "bg-[#7BDDE5] hover:bg-[#5BC8D1] text-slate-900 font-bold" : "border-slate-300"}`}>Choose {plan.name}</Button>
                  </a>
                </div>
              );
            })}
          </div>
          <div className="divide-y divide-slate-100">
            {features.map(section => (
              <div key={section.category}>
                <div className="bg-slate-50/80 px-6 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">{section.category}</div>
                {section.items.map(item => (
                  <div key={item.name} className="grid grid-cols-5 hover:bg-slate-50/30 transition-colors">
                    <div className="p-4 flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-700">{item.name}</span>
                      <TooltipProvider><Tooltip><TooltipTrigger aria-label={`About ${item.name}`}><HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-500" /></TooltipTrigger><TooltipContent className="max-w-xs bg-slate-900 text-white border-slate-800"><p className="text-xs">{item.tooltip}</p></TooltipContent></Tooltip></TooltipProvider>
                    </div>
                    {item.values.map((value, column) => <div key={column} className={`p-4 border-l border-slate-100 flex items-center justify-center ${column === 0 ? "bg-slate-50/30" : column === 2 ? "bg-[#7BDDE5]/5" : column === 3 ? "bg-slate-900/5" : ""}`}>{renderValue(value, column > 0)}</div>)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-4xl mb-20 text-center text-sm text-slate-600 space-y-2">
        <p>Annual plans are billed in full once a year. Sessions are supplied monthly: 2 for Essential, 5 for Prevention and 20 for Premium.</p>
        <p>Per-session averages assume you use every included session. Monthly equivalents and per-session prices are rounded, not separate charges. Add-ons are excluded.</p>
        <p>Subscription savings compare included sessions with a $15.00/session reference, used for calculation only. Relief does not sell single sessions. Annual-versus-monthly billing savings are shown separately; the two savings figures should not be added together.</p>
        <p>Extra sessions are discounted paid-plan add-ons at $12.99 each, $2.01 below the $15.00 reference. They are not available on Relief. All prices are in USD.</p>
      </div>

      <section className="bg-slate-50"><CostCalculator /></section>
      <FAQSection />
      <PromiseSection />
    </div>
  );
}
