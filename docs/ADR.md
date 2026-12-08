# Architecture decisions

- **ADR1 — Pagination.** Keep the page number in the URL and request 16 products at a time with `skip = (page - 1) * 16`. Use the API's total to set the Previous and Next boundaries.
- **ADR2 — Phase 1.** Request title, price, and thumbnail, then render the basic cards as soon as the response arrives.
- **ADR3 — Phase 2.** Fetch full products for the same page in the background. Merge by product ID, preserving the card order, title, price, and thumbnail. Reserve space for rating and stock so the cards stay in place.
- **ADR4 — Independent states.** Keep loading and error states separate for each phase. If enrichment fails, shoppers can still browse the basic grid.
- **ADR5 — Native fetch.** Make all HTTP requests with native `fetch`. Use `fetchClient.js` to handle HTTP errors and forward the abort signal.
- **ADR6 — Cancellation.** Create one `AbortController` per page load and share its signal across both requests. Abort in-flight requests when the page changes or the listing unmounts.
- **ADR7 — Stale responses.** Give each load a unique request ID and apply results only when it matches the active ID. In page 1 → page 2 → page 1, this keeps the first visit's enrichment from overwriting the second.
- **ADR8 — Code ownership.** Keep requests and ID matching in `useProgressiveProducts` and listing state in Zustand. Product mappers convert DummyJSON responses into app data. `Product.enrich()` applies the mapped details, and components render the product.
- **ADR9 — Product details.** Fetch the full product by ID on each visit and map it with `toFullProduct()`. Store the result separately from the listing in Zustand so direct visits work and each request owns its own loading and error state.
- **ADR10 — Page view models.** Keep route parameters and page-specific navigation in a `PageName.viewModel.js` hook beside each page that needs one. The view model calls the data hooks and prepares state and links for rendering. This keeps page components focused on the UI and lets tests exercise URL behavior independently from rendering and fetching.
