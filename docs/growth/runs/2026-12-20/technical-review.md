# December 20 technical source review

One new low-risk growth-utility defect is verified: an out-of-range decimal HTML entity causes the crawler to discard a successful HTTP response and label it `request-failed`. The defect remains present in source. No implementation was made.

Reviewed local source: `98927dec244aea49176a7d4ca6288b74b372c012` (`98927de`). The task supplied GitHub SHA `023ff3c`; this read-only review did not fetch or verify that remote SHA. The scoped crawler, decision engine, public-blog discovery, static-serving helper and their targeted tests have no diff between the December 13 record commit `a32325f` and local HEAD.

## Numeric entity decoding discards route evidence

**Candidate ID:** `html-numeric-entity-audit-resilience`
**Affected source:** `scripts/growth/crawler.mjs:3-6`, with propagation through lines 22 and 110-117.
**Status:** Verified in an offline synthetic fixture; not implemented, shipped or deployment-pending.
**Risk:** Low for a narrowly scoped decoder repair with isolated regression tests. No consumer content, product claims or serving behavior needs to change.

`decodeHtml` passes every matched decimal entity directly to `String.fromCodePoint(Number(n))`. The synthetic entity `&#1114112;` exceeds the Unicode maximum code point. It throws `RangeError: Invalid code point 1114112` during body-text inspection. `crawlRoutes` catches this parsing exception in the same handler as network failures. Its result loses the known HTTP status, title and canonical, and increments the failure total despite receiving HTTP 200.

The existing JSON-LD shape correction handles a different parsing path. The proposed candidate is absent from the reviewed backlog, history and November 29, December 6 and December 13 technical reviews. The December 13 review correctly preserves previous repairs and does not mention numeric-entity decoding.

### Offline reproduction

An inline Node assertion harness imported the checked-in `inspectHtml` and `crawlRoutes`. It constructed a synthetic HTML document with a title, description, canonical, one H1 and repeated body text. The control used `&#65;`. The failing variant changed only that entity to `&#1114112;`.

For the integration check, the harness replaced `globalThis.fetch` with a function returning a synthetic `Response` with status 200 and `content-type: text/html`. It restored the original fetch in `finally`. There were no outbound network requests or database imports.

Observed assertion results:

```text
Control: inspectHtml returns status 200, title "Technical fixture",
canonical "https://stressguru.ai/technical-review-fixture", issueCodes [].

Malformed entity: inspectHtml throws RangeError:
"Invalid code point 1114112".

Mocked crawl: one fetch call returns HTTP 200, but the audit records:
status: null
error: "Invalid code point 1114112"
issues: [{ code: "request-failed", priority: "high",
           evidence: "Invalid code point 1114112" }]
title: absent
canonical: absent
totals: { checked: 1, http200: 0, failures: 1 }
```

These counts describe the synthetic fixture only. No public route with this entity was observed, and no growth or production metric is claimed.

A later authorized repair can validate decimal code points before decoding and handle invalid values without throwing. A replacement-character policy would preserve the route observation. Regression acceptance should retain the valid-entity control and verify that malformed entities preserve HTTP 200, title and canonical in the mocked crawl. This review neither added tests nor changed the decoder.

## Targeted regression results

The following existing database-independent tests ran with cache disabled:

```bash
pnpm exec vitest run server/growthCrawler.test.ts \
  server/growthPublicBlogs.test.ts server/growthUtilities.test.ts \
  server/seoStatic.test.ts --no-cache
```

| Existing test file | Observed result |
| --- | --- |
| `server/growthCrawler.test.ts` | 13 passed |
| `server/growthPublicBlogs.test.ts` | 5 passed |
| `server/growthUtilities.test.ts` | 23 passed |
| `server/seoStatic.test.ts` | 12 passed |

All four test files passed, totaling 53 existing tests. Their passing result does not cover the newly reproduced entity edge case. Vitest used the existing Node configuration without a global setup. Discovery tests use mocked fetch; HTTP cases bind temporary loopback fixture servers. Static-serving tests use temporary files and synthetic publication resolvers, not the application database.

## Existing work and review limits

The history-measurement classifier correction remains unchanged and must not be repeated. Static publication checks still precede snapshots and the SPA fallback. Existing regression tests cover encoded and normalized unpublished paths, published snapshots and temporary lookup failure. Public discovery remains limited to the fixed unauthenticated published listing. JSON-LD shape resilience remains in place.

Newer-blog snapshot coverage and remote hero-path items remain approval-gated backlog work. The December 13 public request timeouts remain an external diagnosis item, not a verified source cause. No recommendation is made to alter these items in this review.

Only the requested technical-review Markdown file was written. No application source or tests were edited. No commit, push, database access, public fetch, browsing, build, deployment, image change, todo change or pricing/product implementation was performed. The pre-existing `todo.md` modification was left untouched. The unfinished December 16 pricing simplification and Panic support work was excluded entirely.

## Source evidence

- `docs/growth/RUNBOOK.md`, `docs/growth/policy.json` and `docs/growth/approvals.json`: scope and approval gates.
- `docs/growth/runs/2026-12-13/technical-review.md`, `docs/growth/backlog.json`, `docs/growth/history.json` and `docs/growth/latest-run.json`: prior work and delivery state.
- `scripts/growth/crawler.mjs:3-6,17-24,88-130`: decoder, inspection and exception handling.
- `scripts/growth/decision-engine.mjs`, `scripts/growth/public-blogs.mjs` and `server/seoStatic.ts`: scoped read-only source inspection.
- `server/growthCrawler.test.ts`, `server/growthPublicBlogs.test.ts`, `server/growthUtilities.test.ts`, `server/seoStatic.test.ts` and `vitest.config.ts`: targeted existing test coverage and execution configuration.
