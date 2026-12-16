# Case study migration / removal plan

**Status:** decision record and plan only. No case URL has been removed or expanded in this round.
**Date:** 14 December 2026

## Why this plan exists

Two instructions have to be reconciled:

1. Earlier management direction: remove the case-study presence from the landing screen. The first-screen teaser **has been removed**. The master brief explicitly said the scope of removing all case pages was *not settled*.
2. The production audit recommends adding substantive case-study sections (brief, approach, results, H2s, contextual links) because the case pages are gallery-heavy.

**The audit recommendation is not accepted while removal is unresolved.** Expanding case pages now would create more content to migrate or delete, and would risk presenting unapproved client claims. No case content was expanded.

## Current local state (preserved URLs)

| URL | State |
|---|---|
| `/cases/` | Work index, labelled as selected creative work and concept pieces |
| `/cases/alongside/` | Preserved, "Portfolio piece", neutral description, no client name |
| `/cases/hypertech/` | Preserved, "Portfolio piece", neutral description, no client name |
| `/cases/redefine-flow/` | Preserved, "Portfolio piece", neutral description, no client name |
| `/cases/recap/` | Preserved, "Portfolio piece", neutral description, no client name |

- Client names, dates and outcome claims from the earlier revision were removed because they could not be verified.
- Gallery media and the approved creative assets are retained.
- The home page still has the work slider; the hero teaser is gone. Whether the slider should also be removed is a management decision.
- Titles are now descriptive and ≥30 characters; descriptions are neutral.

## Options for management

| Option | What changes | Pros | Cons / prerequisites |
|---|---|---|---|
| **A. Keep as portfolio** (current) | No URL change; keep the neutral "Portfolio piece" label; optionally add approved client names later | Preserves links and creative assets; no migration risk | Does not satisfy a full "remove case studies" request; needs portfolio-rights approval |
| **B. Consolidate to one work page** | Keep `/cases/` as a richer portfolio index, then 301 each detail only if the index genuinely contains the same work/context | Fewer thin pages; one strong portfolio URL | The current index does **not** contain equivalent content, so 301s would be soft-404-ish. Expand the index first (with approval) or use C |
| **C. Remove entirely** | Drop case links from navigation/sitemap; return **410 Gone** for detail URLs (or 301 to `/cases/` only where the index is a true replacement); keep an internal archive | Meets a full removal request | Loses backlinks/URL history; needs a backup; irreversible for indexing once crawled |
| **D. Service mapping** | 301 a case to a service page only when it genuinely represents that service | Keeps some equity | Requires written approval and a genuine equivalence; no blanket redirects |

No blanket homepage redirect will be used. Redirects must be one-to-one and tested on staging.

## Decision inputs needed

1. Is the request "remove the home section only" (already done) or "remove all public case pages"?
2. Are the four pieces real client work, concept work, or a mix? Who owns the rights?
3. May any client name or outcome be published?
4. If removed: 410, or 301 to an approved equivalent? Keep an internal archive?
5. Should the home work slider stay?

Until then: **Option A** remains in effect, with neutral labels and no new claims. The redirect map (`docs/REDIRECT_MAP.csv`) records the URLs as `preserve_pending_review`.
