# Progressive Product Catalog

## 1. Get the first grid working

- [x] Scaffold a Vite app with React and JavaScript. Set up React Router.
- [x] Add the `/products` listing route. Read the `page` query parameter and default missing or invalid values to page 1.
- [x] Build `fetchClient.js` with native `fetch`, HTTP error handling, and support for an `AbortSignal`.
- [x] Create a Zustand product listing store and colocate its selectors and tests.
- [x] Request 16 products using `limit=16`, `skip=(page - 1) * 16`, and `select=title,price,thumbnail`. Render the basic cards as soon as the summary request resolves.
- [x] Map the Phase 1 response to the card model outside the fetch client and preserve product IDs.
- [x] Show loading and error states for the initial list request.
- [x] Cancel superseded Phase 1 requests with `AbortController` and guard state updates with the active request version.

## 2. Add pagination and enrichment

- [x] Show only Previous and Next controls and clearly display the current page. Disable Previous on page 1 and use the API's `total` to disable Next on the last page. Update the URL when navigating.
- [x] Extend `useProgressiveProducts` to publish the summary first, then fetch full products for the same page in the background with the same limit and offset. Keep the request orchestration outside the React components.
- [x] Map the full list response to the internal enrichment model. Merge by ID in the progressive loading hook, keeping the summary order and visible fields. Ignore unmatched items and prevent duplicates and stale updates.
- [x] Keep separate loading and error states for Phase 1 and Phase 2. Keep the grid usable while enrichment is pending or if it fails.
- [x] Pass the page request's abort signal to enrichment and check the active request version before applying Phase 2 data or errors. Cancel when the page is superseded or the listing unmounts.
- [x] Keep the same cards mounted, reserve space for ratings, and show enrichment progress and failure separately.

## 3. Add the product detail screen

- [x] Link each card to `/products/:id`.
- [x] Fetch the product by ID, map the response to the detail model, and render its details with loading and error states. Abort the request when the user leaves or changes products.
- [x] Verify direct navigation to a product URL and that Back returns to the previous listing page.

## 4. Verify and submit

- [x] Verify in the browser that the grid appears and is clickable before delayed enrichment arrives, cards stay in place, and a Phase 2 failure leaves the grid usable.
- [x] Verify rapid navigation, including page 1 → page 2 → page 1, with each phase pending. Confirm abandoned requests are canceled and only the current page's results render. See the [listing race tests](src/hooks/useProgressiveProducts.test.js).
- [x] Add Vitest coverage for merge correctness, independent phase errors, and late Phase 2 responses.
- [x] Add direct unit tests for the fetch client's HTTP error and cancellation behavior.
- [x] Write the README with setup instructions, architecture decisions and reasoning, the two-phase state model and merge rules, how cancellation and request versions prevent stale updates, and tradeoffs and assumptions.
- [ ] Verify the README setup steps and production build from a clean checkout. Publish the code to a public GitHub repository.
