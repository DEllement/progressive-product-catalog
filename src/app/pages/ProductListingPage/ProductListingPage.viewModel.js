import {useCallback} from "react";
import {useLocation, useSearchParams} from "react-router";
import {useProgressiveProducts} from "../../../hooks/useProgressiveProducts.js";
import {usePagination} from "../../../hooks/usePagination.js";
import {selectProductsListMeta} from "../../../store/product.selectors.js";
import {useProductStore} from "../../../store/product.store.js";
import {parseEnrichmentDelay} from "../../../config/catalogConfig.js";
import {toProductSummary} from "../../../utils/productMappers.ts";

// ADR10 (docs/ADR.md). Translate listing URL state into data inputs and navigation links.
export function useProductListingPageViewModel() {
    // ADR1 (docs/ADR.md). The URL owns the page number so browser Back restores it.
    const [searchParams, setSearchParams] = useSearchParams();
    const {search} = useLocation();
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const enrichmentDelay = parseEnrichmentDelay(searchParams.get("delay"));
    const simulateEnrichmentError = searchParams.get("enrichmentError") === "1";

    const productLoad = useProgressiveProducts(page, enrichmentDelay);
    const cancel = productLoad.cancel;
    const showSimulatedError = simulateEnrichmentError &&
                               !productLoad.isEnriching &&
                               productLoad.products.some((product) => product.isEnriched);
    const meta = useProductStore(selectProductsListMeta);

    const onPageChange = useCallback((nextPage, reason) => {
        cancel();
        setSearchParams((current) => {
            const params = new URLSearchParams(current);
            params.set("page", String(nextPage));
            return params;
        }, {replace: reason === "correction"});
    }, [cancel, setSearchParams]);

    const pagination = usePagination(page, meta, onPageChange);
    const retryParams = new URLSearchParams(searchParams);
    retryParams.delete("enrichmentError");

    return {
        products: showSimulatedError ? productLoad.products.map(toProductSummary) : productLoad.products,
        isLoading: productLoad.isLoading,
        isEnriching: productLoad.isEnriching,
        error: productLoad.error,
        enrichmentError: productLoad.enrichmentError ?? (showSimulatedError ? new Error("Simulated enrichment error") : undefined),
        pagination,
        breadcrumbs: [{label: "Home", to: "/"}, {label: "Products"}],
        search,
        retryTo: {
            search: retryParams.toString()
    }};
}
