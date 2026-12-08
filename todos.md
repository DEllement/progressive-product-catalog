# Progressive Product Catalog

## 1. Get the first grid working

- [ ] Scaffold a Vite app with React and JavaScript. Set up React Router.
- [ ] Add the `/products` listing route. Read the `page` query parameter and default missing or invalid values to page 1.
- [x] Build `fetchClient.js` with native `fetch`, HTTP error handling, and support for an `AbortSignal`.
- [ ] Map DummyJSON responses to the app's product model outside the fetch client and preserve product IDs.
- [x] Request 16 products using `limit=16`, `skip=(page - 1) * 16`, and `select=title,price,thumbnail`. Render the basic cards as soon as the summary request resolves.
- [x] Show loading and error states for the initial list request.

## 2. Add pagination and enrichment

- [x] Add Previous and Next buttons and display the current page number. Disable Previous on page 1 and use the API's `total` to disable Next on the last page. Update the URL when navigating.
- [ ] Coordinate both requests in `useProgressiveProducts(page)` with independent loading and error states. Give each page load a unique request version.
- [ ] Enable enrichment once the current page's summary is available. Request the full product objects with the same limit and offset.
- [ ] Merge enrichment by ID in a pure utility. Keep the summary order, preserve title, price, and thumbnail, and avoid duplicate cards.
- [ ] Reserve space in each card for fields such as rating or stock. Indicate enrichment progress and errors separately and keep the basic grid usable if enrichment fails.
- [ ] Abort superseded requests with `AbortController`. Pass its signal through the API module and `fetchClient.js` to native `fetch` and check the request version before applying either phase.

## 3. Add the product detail screen

- [ ] Link each card to `/products/:id` and fetch that product by ID. Abort the request when the user leaves or changes products.
- [ ] Show detail loading and error states. Verify direct navigation to a product URL and that Back returns to the previous listing page.

## 4. Verify and submit

- [ ] Delay enrichment and confirm the basic grid is clickable before richer fields appear. Check that cards stay in place and that a Phase 2 failure leaves the grid usable.
- [ ] Test rapid navigation, including page 1 → page 2 → page 1, while each phase is pending. Confirm abandoned requests are canceled and only the current page is rendered.
- [ ] Optionally add Vitest coverage for HTTP errors and cancellation, merging by ID, and stale responses.
- [ ] Write the README with setup instructions, architecture decisions, the two-phase state and merge flow, how request versions and cancellation prevent stale updates, and tradeoffs and assumptions.
- [ ] Run the production build, publish the code to a public GitHub repository, and verify the README setup steps from a clean checkout.
