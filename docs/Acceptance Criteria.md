# Acceptance criteria

## Browsing and pagination

- The React app lets users browse the product listing and open a product detail page.
- The listing requests 16 products per page from DummyJSON using `limit` and `skip`. The last page can contain fewer products.
- Pagination shows the current page number and provides only **Previous** and **Next** controls.

## Two-phase loading

- Phase 1 requests `GET /products?limit=16&skip={offset}&select=title,price,thumbnail`. The grid shows the title, price, and thumbnail as soon as the summary is available.
- Phase 2 fetches full products for the same page in the background using the same limit and offset, or by requesting each product by ID. The grid remains usable while enrichment is pending.
- Each response is mapped to the internal product model. Enrichment merges by product ID, preserves the displayed summary fields and card order, and adds no duplicate cards.
- The two phases have independent loading and error states. A summary failure shows a listing error. An enrichment failure shows a warning while the basic cards remain visible.
- Richer fields such as rating and stock fill the reserved space without making cards flicker or shift.

## Cancellation and stale responses

- Superseded requests are canceled with `AbortController`.
- A late response from either phase cannot update the current page. This also holds when returning to the same page after a quick page 1 → 2 → 1 sequence.

## Code organization

- A reusable `fetchClient.js` uses native `fetch`, handles HTTP errors, and supports cancellation.
- A reusable data-loading hook or module owns the two-phase orchestration and merge outside the rendering components.
- Components, hooks, and utility modules have clear responsibilities. The structure can accommodate additional screens without reorganizing the data-loading flow.

## Optional

- Tests cover fetch errors, cancellation, and merge behavior, including a late Phase 2 response from an abandoned page.
- A tile or page-level indicator shows when additional details are loading.

## Submission

- The source code is available in a public GitHub repository.
- The README explains setup, architecture decisions and reasoning, the two phases and merge rules, state and request identity, stale-response prevention, and tradeoffs and assumptions.
