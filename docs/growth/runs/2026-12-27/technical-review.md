# December 27 technical review

One fresh, low-risk growth-audit defect is verified in an offline fixture: a later `noindex` robots tag is ignored when an earlier robots tag says `index`. A narrowly scoped diagnostic fix is justified on functional-correctness grounds. No implementation was made, and no affected production page was established. There is no application-change quota.

Reviewed local HEAD: `36d03b1b2e279ca68b485eb77972e8be1fda002b`. This review did not fetch or verify GitHub delivery.

## New finding: order-dependent noindex false-negative

**Candidate:** `robots-meta-first-match-false-negative`
**Affected implementation:** `scripts/growth/crawler.mjs:28,62`
**Relevant test file:** `server/growthCrawler.test.ts`
**Risk:** Low for an isolated audit-utility correction. The defect affects diagnostic evidence, not server routing or actual indexing directives.

`getMeta` uses `metas.find(...)`, so the robots check sees only the first matching tag. With `<meta name="robots" content="index, follow"><meta name="robots" content="noindex">`, `inspectHtml` returns no `noindex` issue. Reversing the same two tags produces the issue. An explicit noindex directive should not disappear from the audit because another robots tag precedes it.

Four pure-fixture assertions passed against the existing export:

| Robots tags, in document order | Observed issue codes |
| --- | --- |
| `index, follow` | `[]` |
| `noindex` | `["noindex"]` |
| `index, follow`, then `noindex` | `[]` (false-negative) |
| `noindex`, then `index, follow` | `["noindex"]` |

### Reproducer

Run from the repository root. This imports only the dependency-light audit utility and performs no network I/O or writes.

```bash
node --input-type=module <<'JS'
import { inspectHtml } from './scripts/growth/crawler.mjs';
const url = 'https://stressguru.ai/technical-review-fixture';
const index = '<meta name="robots" content="index, follow">';
const noindex = '<meta name="robots" content="noindex">';
for (const tags of [index, noindex, index + noindex, noindex + index]) {
  const html = `<html><head><title>Technical fixture</title>
<meta name="description" content="Technical fixture description">
<link rel="canonical" href="${url}">${tags}</head>
<body><h1>Technical fixture</h1><p>${'Read-only fixture text. '.repeat(20)}</p></body></html>`;
  console.log(inspectHtml(html, url).issues.map(issue => issue.code));
}
JS
```

A later authorized repair can inspect all robots meta directives for noindex instead of checking only the first. Regression acceptance should include both tag orders and the index-only control. No changes to consumer metadata, approval rules or serving behavior are needed. The existing tests do not cover multiple robots tags.

A read-only scan found no multiple-robots-tag instance in the 228 existing local built HTML files under `dist/public`. The fixture proves a utility defect, not a current public indexing blocker. An audit-only run remains appropriate if the parent does not select this optional utility repair.

## Existing work preserved

The December 20 invalid numeric entity fix is already delivered as recorded in `docs/growth/history.json`. Pure controls passed: `&#1114112;` becomes the replacement character and `&#65;` becomes `A`. Do not implement that repair again.

Pure assertions also verified that all 11 actual backlog entries matching implemented, unmeasured history retain `duplicate-implementation-pending-measurement`. The prior classifier repair remains present.

Source review of `server/seoStatic.ts` and `server/seoStatic.test.ts` found no fresh routing repair to propose. Logical publication checks precede snapshots and trailing-slash redirects. Existing tests cover unpublished paths, encoded/normalized variants, published snapshots, private noindex responses, missing routes and temporary lookup failure. These tests were inspected, not rerun.

The newer-article snapshot coverage and remote hero-path items in `docs/growth/backlog.json` are existing approval-gated backlog, not new findings. Their product/content/data implications remain outside this review.

## Scope and gates

Read `docs/growth/RUNBOOK.md`, policy, approvals, history, backlog, experiments, latest-run metadata and prior technical reviews. Inspected growth crawler, discovery, metrics, inventory, runner, decision engine and relevant tests. The new candidate is absent from the reviewed history, backlog and prior technical reviews.

Only this Markdown file was created. No source or test edits, commit, push, database import/query, production server, public fetch, build, deployment, image/content/pricing/infrastructure change, approval-policy change or `todo.md` edit occurred. The pre-existing `todo.md` modification and concurrent run files were preserved. Full release validation was not repeated during this bounded read-only review.
