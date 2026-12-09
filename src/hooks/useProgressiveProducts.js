import {useCallback, useEffect, useRef} from "react";
import {api} from "../api/fetchClient.js";
import {DEFAULT_ENRICHMENT_DELAY_MS, PRODUCTS_PER_PAGE} from "../config/catalogConfig.js";
import {useProductStore} from "../store/product.store.js";
import {
    selectEnrichmentError,
    selectIsEnriching,
    selectIsSummaryLoading,
    selectListingPage,
    selectPaginationMeta,
    selectProducts,
    selectSummaryError,
} from "../store/product.selectors.js";
import {toProductEnrichment, toProductSummary} from "../utils/productMappers.ts";
import {usePagination} from "./usePagination.js";

// ADR8 (docs/ADR.md). The hook owns the request flow and the store owns listing state.
export function useProgressiveProducts(
    page,
    onPageChange,
    enrichmentDelay = DEFAULT_ENRICHMENT_DELAY_MS,
    simulateEnrichmentError = false,
) {
    const listingPage = useProductStore(selectListingPage);
    const meta = useProductStore(selectPaginationMeta);
    const products = useProductStore(selectProducts);
    const isLoading = useProductStore(selectIsSummaryLoading);
    const error = useProductStore(selectSummaryError);
    const isEnriching = useProductStore(selectIsEnriching);
    const enrichmentError = useProductStore(selectEnrichmentError);
    const activeRequest = useRef(null);
    const changePage = useCallback((...args) => {
        activeRequest.current?.abort();
        onPageChange(...args);
    }, [onPageChange]);
    const pagination = usePagination(page, meta, changePage);

    useEffect(() => {
        // ADR6 (docs/ADR.md). Both phases share one controller for this page load.
        const controller = new AbortController();
        const {signal} = controller;
        const {beginListingLoad, setSummary, setEnrichment, setSummaryError, setEnrichmentError} = useProductStore.getState();
        const requestId = beginListingLoad(page);
        const options = {
            limit: PRODUCTS_PER_PAGE,
            skip: (page - 1) * PRODUCTS_PER_PAGE,
            signal,
        };
        activeRequest.current = controller;

        async function loadProducts() {
            let summaries;
            try {
                const {products, total, limit} = await api.getProductsSummaries(options);
                if (signal.aborted) return;

                summaries = products.map(toProductSummary);
                // ADR2 (docs/ADR.md). Publish the basic cards before requesting details.
                setSummary(requestId, {products: summaries, total, limit});
            } catch (error) {
                if (!signal.aborted) setSummaryError(requestId, error);
                return;
            }

            if (signal.aborted || summaries.length === 0) return;

            // ADR3 (docs/ADR.md). Request full products with the same limit and offset.
            try {
                const {products} = await api.getProducts({...options, delay: enrichmentDelay});
                if (signal.aborted) return;
                if (simulateEnrichmentError) throw new Error("Simulated enrichment error");

                const detailsById = new Map(products.map((product) => [product.id, product]));
                // ADR3 (docs/ADR.md). Walk the summaries to preserve card order and count.
                const enrichedProducts = summaries.map((summary) => {
                    const details = detailsById.get(summary.id);
                    return details ? summary.enrich(toProductEnrichment(details)) : summary;
                });
                setEnrichment(requestId, enrichedProducts);
            } catch (error) {
                // ADR4 (docs/ADR.md). An enrichment error leaves the summary cards visible.
                if (!signal.aborted) setEnrichmentError(requestId, error);
            }
        }

        void loadProducts();

        return () => {
            // ADR6 (docs/ADR.md). Cleanup also covers browser Back and leaving the listing.
            controller.abort();
            activeRequest.current = null;
        };
    }, [page, enrichmentDelay, simulateEnrichmentError]);

    useEffect(() => () => useProductStore.getState().reset(), []);

    const current = listingPage === page;

    return {
        pagination,
        products: current ? products : [],
        isLoading: !current || isLoading,
        error: current ? error : undefined,
        isEnriching: current && isEnriching,
        enrichmentError: current ? enrichmentError : undefined,
    };
}
