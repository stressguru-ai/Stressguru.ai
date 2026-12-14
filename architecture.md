# StressGuru website architecture

The existing application uses React, Vite, TypeScript, Tailwind CSS and Wouter for its public frontend. Express/tRPC/MySQL remain the existing backend; the December 14 pricing update requires no database or backend service access.

Retain the established teal, slate and white design, current typography, photographic hero sections, mobile stacked pricing cards and desktop five-column feature comparison. This is a pricing clarity update, not a redesign. Preserve existing navigation, images, care boundaries and App Store destinations.

`shared/plan-pricing.json` holds the approved USD prices in integer cents and monthly session allowances. `shared/pricing.ts` calculates included-session averages, annual-billing savings and add-on costs. The frontend uses a shared `PlanPrice` component so both responsive layouts show the same calculations. The existing static SEO and public AI-summary generators read the same approved data for crawlable pricing.

Keep the current build and deployment architecture. Save validated source through the existing Manus origin with auto-publication disabled, then export only the intended committed delta to the existing GitHub shipping checkout. A GitHub push is not an AWS deployment.
