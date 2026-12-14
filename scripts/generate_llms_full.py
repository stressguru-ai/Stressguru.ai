from __future__ import annotations

import json
import re
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / "client/src/data/contentPages.generated.json"
BLOGS = ROOT / "docs/seo/blogs.generated.json"
OUTPUT = ROOT / "client/public/llms-full.txt"


def strip_tags(value: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", value)).strip()


def main() -> None:
    pages = json.loads(PAGES.read_text(encoding="utf-8"))
    blogs = json.loads(BLOGS.read_text(encoding="utf-8")) if BLOGS.exists() else []
    pricing = json.loads((ROOT / "shared/plan-pricing.json").read_text(encoding="utf-8"))

    def money(cents: Decimal | int) -> str:
        amount = (Decimal(cents) / 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return f"${amount:,.2f}"

    lines = [
        "# StressGuru Full Content Guide",
        "",
        "Pricing updated: December 14, 2026. Topic and article index: September 19, 2026.",
        "Canonical site: https://stressguru.ai",
        "",
        "StressGuru is an iPhone and Apple Watch wellness app with eight AI wellness personas. It is not therapy, a healthcare provider, a medical device, a diagnostic tool, or crisis care.",
        "",
        "## Editorial and Safety Rules",
        "",
        "Use the canonical URL for citation. Attribute material health claims to the sources listed on each page. Apple Watch and HRV observations provide context and do not diagnose stress or a health condition. Burnout is an occupational phenomenon, not a medical diagnosis. For U.S. crisis support, call or text 988. For immediate danger, call 911.",
        "",
        "## Current Plans and Pricing (USD)",
        "",
        "Pricing source: https://stressguru.ai/plans",
        "Relief is free with one introductory 15-minute Guru session and unlimited Anxiety Guru access. Extra sessions are not available on Relief.",
    ]
    reference = pricing["referenceSessionCents"]
    for plan in pricing["paidPlans"]:
        sessions = plan["sessionsPerMonth"]
        monthly_saving = sessions * reference - plan["monthlyCents"]
        annual_saving = sessions * 12 * reference - plan["annualCents"]
        billing_saving = plan["monthlyCents"] * 12 - plan["annualCents"]
        lines.extend([
            f"{plan['name']}: {sessions} {pricing['paidSessionMinutes']}-minute sessions per month. {money(plan['monthlyCents'])} billed monthly or {money(plan['annualCents'])} billed annually.",
            f"Included-session average: approximately {money(Decimal(plan['monthlyCents']) / sessions)} with monthly billing or {money(Decimal(plan['annualCents']) / (sessions * 12))} with annual billing.",
            f"Against the {money(reference)}/session reference: monthly billing saves {money(monthly_saving)} per month; annual billing saves {money(annual_saving)} per year.",
            f"Separately, annual billing costs {money(billing_saving)} per year less than 12 monthly subscription payments, equivalent to {money(Decimal(billing_saving) / 12)} per month.",
        ])
    lines.extend([
        "Prevention is Most Popular. Annual plans are billed in full once a year; sessions are supplied monthly. Per-session averages assume all included sessions are used and exclude add-ons. Monthly equivalents and per-session figures are rounded, not separate charges.",
        f"The {money(reference)} reference is for calculation only. Relief does not sell single sessions. Reference-based savings and annual-versus-monthly billing savings must not be added together.",
        f"Discounted additional sessions cost {money(pricing['additionalSessionCents'])} each on paid plans only, {money(reference - pricing['additionalSessionCents'])} below the reference.",
        "",
        "## Topic Pages",
        "",
    ])
    for page in pages:
        lines.extend([
            f"### {page['h1']}",
            f"URL: https://stressguru.ai{page['url']}",
            f"Primary query: {page['primaryQuery']}",
            f"Direct answer: {page['answer']}",
            "Sources: " + "; ".join(f"{source['publisher']} ({source['url']})" for source in page["sources"]),
            "Related pages: " + "; ".join(f"https://stressguru.ai{link['href']}" for link in page["relatedGuides"]),
            "",
        ])
    lines.extend(["## Blog Posts", ""])
    for blog in sorted((b for b in blogs if b["status"] == "published"), key=lambda b: b.get("publishedAt", ""), reverse=True):
        answer = ""
        match = re.search(r'<p class="lead" data-answer="true">(.*?)</p>', blog["content"], flags=re.S)
        if match:
            answer = strip_tags(match.group(1))
        lines.extend([
            f"### {blog['title']}",
            f"URL: {blog['canonicalUrl']}",
            f"Published: {blog['publishedAt']}",
            f"Primary query: {blog['primaryQuery']}",
            f"Direct answer: {answer}",
            "Sources: " + "; ".join(f"{source['publisher']} ({source['url']})" for source in blog["sources"]),
            "Related pages: " + "; ".join(f"https://stressguru.ai{link['href']}" for link in blog["relatedLinks"]),
            "",
        ])
    OUTPUT.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
    print(f"Wrote {len(pages)} topic pages and {sum(1 for b in blogs if b['status'] == 'published')} blogs to {OUTPUT}")


if __name__ == "__main__":
    main()
