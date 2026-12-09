import {useCallback} from "react";
import {useLocation, useSearchParams} from "react-router";
import {useProgressiveProducts} from "../../../hooks/useProgressiveProducts.js";
import {parseEnrichmentDelay} from "../../../config/catalogConfig.js";

// ADR10 (docs/ADR.md). Translate listing URL state into data inputs and navigation links.
export function useProductListingPageViewModel() {
    // ADR1 (docs/ADR.md). The URL owns the page number so browser Back restores it.
    const [searchParams, setSearchParams] = useSearchParams();
    const {search} = useLocation();
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const enrichmentDelay = parseEnrichmentDelay(searchParams.get("delay"));
    const simulateEnrichmentError = searchParams.get("enrichmentError") === "1";

    const onPageChange = useCallback((nextPage, reason) => {
        setSearchParams((current) => {
            const params = new URLSearchParams(current);
            params.set("page", String(nextPage));
            return params;
        }, {replace: reason === "correction"});
    }, [setSearchParams]);

    const listing = useProgressiveProducts(page, onPageChange, enrichmentDelay, simulateEnrichmentError);
    const retryParams = new URLSearchParams(searchParams);
    retryParams.delete("enrichmentError");

    return {
        listing,
        breadcrumbs: [{label: "Home", to: "/"}, {label: "Products"}],
        listingSearch: search,
        retryTo: {
            search: retryParams.toString()
    }};
}
