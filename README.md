# Progressive Product Catalog

A React catalog that shows 16 products at a time. Cards show the name, price, and thumbnail first, then add rating and stock as the full product data arrives.

[Live demo](https://progressive-product-catalog.pages.dev/)

## Run locally

Use Node.js 24.15+ (24.x) or 26+ and npm.

```bash
npm ci
npm run dev
```

Open the local URL Vite prints and select **Products**. The app uses the public DummyJSON product endpoints.

- **Optional configuration** — Make a copy of [`.env.example`](.env.example) and name the copy `.env`, or run `npm run env:setup` to create it for you. The defaults are 16 products per page and a 1,000 ms enrichment delay, with a 5,000 ms maximum. Restart Vite after changing the file.
- **Try the failure path** — In the Products header, check **Simulate enrichment error** and click **Apply**. The basic cards stay visible when the warning appears. **Try again** clears the simulation and reloads the current page.
- **Checks** — Run `npm test -- --run`, `npm run lint`, and `npm run typecheck`.
- **Live API smoke test** — Run `npm run test:api` to check the summary, enrichment, and product detail endpoints against DummyJSON or your configured API URL. This requires network access and is skipped in the regular unit suite.

## Build and deploy

```bash
npm run build
npm run preview
```

Vite compiles the app into static files in `dist/`. The preview command serves that build locally so you can check it before publishing.

For deployment, configure a static host to run `npm ci` and `npm run build`, then publish `dist/`. Serve the app at the site root and configure an SPA fallback to `index.html` for application URLs like `/products/42`. This lets direct links and browser refreshes work while the host serves assets normally.

Set any `VITE_*` overrides in the host's build environment. Vite embeds them in the client bundle, so use public values and rebuild after changing them. The browser calls DummyJSON directly, so the deployment only needs static hosting.

## Architecture

- **Routing** — React Router maps URLs to screens. Keeping the page number in the URL (`/products?page=2`) lets refresh and browser Back restore it.
- **UI** — Pages and components render the grid, pagination, details, and loading or error states. They pass navigation and user input to the hooks.
- **Page view models** — The listing and detail pages each have a `.viewModel.js` hook that translates route state into data-hook inputs and prepares navigation links for the page.
- **Data loading** — [`useProgressiveProducts`](src/hooks/useProgressiveProducts.js) coordinates the two requests and cancellation. `useProductDetail` displays a cached product when available and fetches the full product by ID on every visit.
- **State** — The [Product Store](src/store/product.store.js) keeps product snapshots by page and the latest pagination metadata. `selectProductsByPage(page)` reads a cached page, `selectProductById(id)` supplies the cached detail preview, and `enrichProducts` merges listing details by product ID. Request state lives in the loading hooks.
- **Product model** — [Product mappers](src/utils/productMappers.ts) translate API responses into the app's model. `Product` provides behavior such as applying enrichment and formatting prices.
- **HTTP** — [`fetchClient.js`](src/api/fetchClient.js) uses native `fetch` to contact DummyJSON, checks HTTP status, and forwards the abort signal. The app injects the client through `ApiProvider`, and loading hooks access it through `useApi`. Tests can provide fake clients.

The React UI and hooks use JavaScript. TypeScript defines the API response types and the internal `Product` model, and checks how the mappers convert between them. Run `npm run typecheck` to check those contracts. The types describe the expected API data at compile time, so live responses can still differ from that contract.

```mermaid
flowchart TB
    Router["React Router"] --> Listing["Product listing page"]
    Router --> Detail["Product detail page"]
    Listing --> ListingVM["Listing page view model"]
    Detail --> DetailVM["Detail page view model"]
    ListingVM --> Progressive["useProgressiveProducts"]
    DetailVM --> ProductDetail["useProductDetail"]
    Progressive -->|Reads and updates cached pages| Store["Product Store"]
    ProductDetail -->|Reads cached product by ID| Store
    Progressive --> ApiHook["useApi"]
    ProductDetail --> ApiHook
    ApiHook --> Provider["ApiProvider"]
    Provider --> Client["fetchClient.js"]
    Progressive --> Mappers["Product mappers"]
    ProductDetail --> Mappers
    Mappers --> Product["Product model"]
    Client --> API["DummyJSON Products API"]
```

## Project structure

```text
src/
├── app/
│   ├── routes.js     React Router route definitions
│   ├── pages/        Home, product listing, and product details
│   ├── layouts/      Shared header, footer, and page shell
│   └── components/   Shared UI such as breadcrumbs and pagination
├── hooks/            Listing and detail loading, plus pagination
├── store/            Zustand state, actions, and selectors
├── api/              Native fetch client, API response types, and HTTP errors
├── models/           Product model and loading status definitions
├── utils/            Product mappers and object helpers
└── config/           Environment values and catalog defaults
docs/                 Architecture decision log
scripts/              Local environment setup
```

Pages and reusable components have their own folders with their SCSS files. Page-specific components live under their page's `components/` folder. Tests live alongside the code they cover.

## How the two phases work

1. **Show the basics.** Request `/products?limit=16&skip={offset}&select=title,price,thumbnail`, where `offset = (page - 1) * 16` with the default page size. Map the response and publish the cards immediately. The API's total determines when Next is available.
2. **Enrich in the background.** Fetch full products with the same limit and offset. Index the response by ID and walk the original list, adding details to matching products. This keeps the original order, count, title, price, and thumbnail. The cards reserve space for rating and stock before either arrives. If the second request fails, the grid stays visible and the page shows a warning.

The loading hook tracks summary and enrichment progress and errors for the current load. A failed or empty summary skips enrichment. The view model owns the current URL page and wires pagination to the loading hook.

```mermaid
flowchart TD
    Page["Page number from URL"] --> Hook["useProgressiveProducts starts a new load"]
    Hook --> Summary["1 · Fetch summary via fetchClient"]
    Summary --> Basic["Map and publish summary to Product Store"]
    Basic --> Cards["Grid shows title, price, and thumbnail"]
    Basic --> Details["2 · Fetch full products via fetchClient"]
    Details --> Merge["Map details and pass them to the Product Store"]
    Merge --> Enriched["Product Store merges cached products by ID"]
    Enriched --> Updated["Same cards show rating and stock"]
    Details -->|On error| Warning["Keep basic cards and show a warning"]
```

### Rapid navigation

Each load gets a fresh `AbortController` shared by both phases. Navigation through the listing controls aborts before updating the URL, and effect cleanup covers Back, Forward, and unmounting. The loader publishes results and errors only while its controller is active and its signal is live. In page 1 → page 2 → page 1, the two visits to page 1 have different controllers, so the first visit cannot overwrite the second.

## Tradeoffs and assumptions

- **Two requests per populated page.** The smaller first response gets the basics on screen sooner. A single batch for Phase 2 avoids one request per card.
- **Offset pagination assumes stable ordering.** If the dataset changes between requests, unmatched cards keep their summary. The merge never appends extra items.
- **Page snapshots stay in memory.** Revisiting a page still fetches fresh data and shows skeletons until the summary arrives. The latest pagination metadata remains available between loads.

See the [architecture decisions](docs/ADR.md) and [acceptance criteria](docs/Acceptance%20Criteria.md) for more detail.
