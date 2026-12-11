# Architecture decisions

- **ADR1 — Pagination.** Keep the page number in the URL and request 16 products at a time with `skip = (page - 1) * 16`. Use the API's total to set the Previous and Next boundaries.
- **ADR2 — Phase 1.** Request title, price, and thumbnail, then render the basic cards as soon as the response arrives.
- **ADR3 — Phase 2.** Fetch full products for the same page in the background. Merge by product ID, preserving the card order, title, price, and thumbnail. Reserve space for rating and stock so the cards stay in place.
- **ADR4 — Independent states.** Keep loading and error states separate for each phase. If enrichment fails, shoppers can still browse the basic grid.
- **ADR5 — Native fetch.** Make all HTTP requests with native `fetch`. Use `fetchClient.js` to handle HTTP errors and forward the abort signal.
- **ADR6 — Cancellation.** Create one `AbortController` per page load and share its signal across both requests. Abort in-flight requests when the page changes or the listing unmounts.
- **ADR7 — Stale responses.** Use the active controller as request identity in the loading hook. Check its identity and abort signal before publishing either phase's results or errors. The two visits in page 1 → page 2 → page 1 have different controllers.
- **ADR8 — Code ownership.** Keep requests and phase state in `useProgressiveProducts`. The Product Store owns page snapshots, API pagination metadata, and merging enrichment by ID. Product mappers convert DummyJSON responses into app data, and `Product.enrich()` applies mapped details.
- **ADR9 — Product details.** Display the cached product when available while fetching the full product by ID on each visit. Map the response with `toFullProduct()` so direct links work. Keep the request result and error local to `useProductDetail` because no other screen consumes them.
- **ADR10 — Page view models.** Keep route parameters and page-specific navigation in a `PageName.viewModel.js` hook beside each page that needs one. The view model calls the data hooks, connects pagination to navigation and cancellation, and prepares state and links for rendering. This keeps page components focused on the UI and lets tests exercise URL behavior independently from rendering and fetching.
