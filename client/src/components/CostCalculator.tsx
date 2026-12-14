import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/oura/ScrollReveal";
import { additionalSessionCents, formatMoney, getMonthlyCostCents, paidPlans } from "@shared/pricing";

const prevention = paidPlans.find(plan => plan.id === "prevention")!;

export default function CostCalculator() {
  const [supportCost, setSupportCost] = useState(150);
  const [sessionsPerMonth, setSessionsPerMonth] = useState(4);
  const enteredMonthlyCents = supportCost * 100 * sessionsPerMonth;
  const stressGuruMonthlyCents = getMonthlyCostCents(prevention, sessionsPerMonth);
  const extraSessions = Math.max(0, sessionsPerMonth - prevention.sessionsPerMonth);
  const monthlyDifferenceCents = enteredMonthlyCents - stressGuruMonthlyCents;

  return (
    <section className="py-12 bg-slate-50">
      <div className="container mx-auto px-6 max-w-6xl">
        <ScrollReveal width="100%">
          <div className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-light text-slate-900 mb-6 tracking-tight">
              See the Cost <span className="font-bold">Side by Side.</span>
            </h2>
            <p className="text-xl text-slate-500 font-light max-w-2xl mx-auto">
              Compare the support cost you enter with Prevention, starting at {formatMoney(prevention.monthlyCents)} per month for five 30-minute Guru sessions. StressGuru is an AI wellness app, not therapy or healthcare.
            </p>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white rounded-[2rem] p-8 md:p-12 shadow-xl border border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-12 items-center">
              <div className="space-y-10">
                <div>
                  <div className="flex justify-between items-center gap-3 mb-4">
                    <label id="support-cost-label" className="text-lg font-medium text-slate-700">Your Current Support Cost per Session</label>
                    <span className="text-2xl font-bold text-slate-900">${supportCost}</span>
                  </div>
                  <Slider aria-labelledby="support-cost-label" value={[supportCost]} onValueChange={value => setSupportCost(value[0])} min={50} max={300} step={10} className="py-4" />
                  <p className="text-sm text-slate-500 mt-2">Enter the amount you want to compare.</p>
                </div>
                <div>
                  <div className="flex justify-between items-center gap-3 mb-4">
                    <label id="session-count-label" className="text-lg font-medium text-slate-700">Support Sessions per Month</label>
                    <span className="text-2xl font-bold text-slate-900">{sessionsPerMonth}</span>
                  </div>
                  <Slider aria-labelledby="session-count-label" value={[sessionsPerMonth]} onValueChange={value => setSessionsPerMonth(value[0])} min={1} max={8} step={1} className="py-4" />
                  <p className="text-sm text-slate-500 mt-2">Above five sessions, the StressGuru estimate adds {formatMoney(additionalSessionCents)} for each extra session.</p>
                </div>
              </div>
              <div className="bg-slate-900 rounded-3xl p-8 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-[#7BDDE5] rounded-full blur-[100px] opacity-20 -mr-16 -mt-16" />
                <div className="relative z-10" aria-live="polite" data-support-comparison>
                  <div className="mb-8">
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Monthly Comparison</div>
                    <div className="flex flex-wrap gap-2 justify-between items-end border-b border-white/10 pb-4 mb-4">
                      <span className="text-slate-300">Your entered estimate</span>
                      <span className="text-2xl font-bold text-red-400">{formatMoney(enteredMonthlyCents)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-between items-end">
                      <span className="text-[#7BDDE5] font-bold">StressGuru Prevention</span>
                      <span className="text-2xl font-bold text-[#7BDDE5]">{formatMoney(stressGuruMonthlyCents)}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-3">Five included sessions{extraSessions ? ` + ${extraSessions} paid extra ${extraSessions === 1 ? "session" : "sessions"}` : "; no add-ons needed"}. Monthly billing.</p>
                  </div>
                  <div className="pt-8 border-t border-white/10">
                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Difference From Your Estimate</div>
                    <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                      {formatMoney(monthlyDifferenceCents)}<span className="text-lg text-slate-400 font-medium">/month</span>
                    </div>
                    <div className="text-lg text-[#7BDDE5] font-medium">{formatMoney(monthlyDifferenceCents * 12)} across 12 months</div>
                    <p className="text-xs text-slate-300 mt-3">Assumes the same costs and session count each month. This is a budget comparison between different services, not an annual-billing discount or a recommendation to replace professional care.</p>
                  </div>
                  <div className="mt-8">
                    <a href="https://apps.apple.com/us/app/stressguru-ai/id6748682052" target="_blank" rel="noopener noreferrer">
                      <Button className="w-full h-auto min-h-9 whitespace-normal rounded-full bg-white text-slate-900 hover:bg-slate-100 font-bold">View Prevention in App Store</Button>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-[2rem] p-8 shadow-lg border border-slate-100 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Choose Based on How Often You Want to Check In</h3>
                <p className="text-slate-600 leading-relaxed">Prevention includes five 30-minute Guru sessions each month for {formatMoney(prevention.monthlyCents)}. That is approximately $10.00 per included session when you use all five.</p>
              </div>
            </div>
            <div className="bg-white rounded-[2rem] p-8 shadow-lg border border-slate-100 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Start Free if You Want to Try the App First</h3>
                <p className="text-slate-600 leading-relaxed">Relief is free. Try the app before deciding whether Essential, Prevention or Premium matches your pace. Compare annual-billing savings in the plan cards above.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
