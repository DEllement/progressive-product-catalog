import {useCallback, useEffect, useRef} from "react";
import {api} from "../api/fetchClient.js";
import {DEFAULT_ENRICHMENT_DELAY_MS, PRODUCTS_PER_PAGE} from "../config/catalogConfig.js";
import {useZustandProductStore} from "../store/product.store.js";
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
    const listingPage = useZustandProductStore(selectListingPage);
    const meta = useZustandProductStore(selectPaginationMeta);
    const products = useZustandProductStore(selectProducts);
    const isLoading = useZustandProductStore(selectIsSummaryLoading);
    const error = useZustandProductStore(selectSummaryError);
    const isEnriching = useZustandProductStore(selectIsEnriching);
    const enrichmentError = useZustandProductStore(selectEnrichmentError);
    const activeRequest = useRef(null);
    const cancelLoading = useCallback(() => {
        activeRequest.current?.abort();
    }, []);
    const pagination = usePagination(page, meta, onPageChange, cancelLoading);

    useEffect(() => {
        // ADR6 (docs/ADR.md). Both phases share one controller for this page load.
        const controller = new AbortController();
        const {signal} = controller;
        const {startPage, showSummary, showEnrichment, showSummaryError, showEnrichmentError} =
            useZustandProductStore.getState();
        const requestId = startPage(page);
        const options = {
            limit: PRODUCTS_PER_PAGE,
            skip: (page - 1) * PRODUCTS_PER_PAGE,
            signal,
        };
        activeRequest.current = controller;

        async function loadProducts() {
            let summaries;
            try {
                const {products, total, limit} = await api.getSummaryPage(options);
                if (signal.aborted) return;

                summaries = products.map(toProductSummary);
                // ADR2 (docs/ADR.md). Publish the basic cards before requesting details.
                showSummary(requestId, {products: summaries, total, limit});
            } catch (error) {
                if (!signal.aborted) showSummaryError(requestId, error);
                return;
            }

            if (signal.aborted || summaries.length === 0) return;

            // ADR3 (docs/ADR.md). Request full products with the same limit and offset.
            try {
                const {products} = await api.getEnrichmentPage({...options, delay: enrichmentDelay});
                if (signal.aborted) return;
                if (simulateEnrichmentError) throw new Error("Simulated enrichment error");

                const detailsById = new Map(products.map((product) => [product.id, product]));
                // ADR3 (docs/ADR.md). Walk the summaries to preserve card order and count.
                const enrichedProducts = summaries.map((summary) => {
                    const details = detailsById.get(summary.id);
                    return details ? summary.enrich(toProductEnrichment(details)) : summary;
                });
                showEnrichment(requestId, enrichedProducts);
            } catch (error) {
                // ADR4 (docs/ADR.md). An enrichment error leaves the summary cards visible.
                if (!signal.aborted) showEnrichmentError(requestId, error);
            }
        }

        void loadProducts();

        return () => {
            // ADR6 (docs/ADR.md). Cleanup also covers browser Back and leaving the listing.
            controller.abort();
            activeRequest.current = null;
        };
    }, [page, enrichmentDelay, simulateEnrichmentError]);

    useEffect(() => () => useZustandProductStore.getState().reset(), []);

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
