import {useCallback, useEffect, useRef, useState} from "react";
import {useApi} from "../api/ApiProvider.jsx";
import {DEFAULT_ENRICHMENT_DELAY_MS, PRODUCTS_PER_PAGE} from "../config/catalogConfig.js";
import {selectProductsByPage} from "../store/product.selectors.js";
import {useProductStore} from "../store/product.store.js";
import {toProductEnrichment, toProductSummary} from "../utils/productMappers.ts";

const emptyProducts = [];

// ADR8 (docs/ADR.md). Keep request state local and publish product data to the store.
export function useProgressiveProducts(page, enrichmentDelay = DEFAULT_ENRICHMENT_DELAY_MS) {
    const api = useApi();
    const products = useProductStore(selectProductsByPage(page));
    const [loadState, setLoadState] = useState(() => ({api, page, enrichmentDelay, isLoading: true}));

    const inputsChanged = loadState.api !== api || loadState.page !== page ||
        loadState.enrichmentDelay !== enrichmentDelay;
    if (inputsChanged)
        setLoadState({api, page, enrichmentDelay, isLoading: true});

    const currControllerRef = useRef(null);
    const cancel = useCallback(() => currControllerRef.current?.abort(), []);

    useEffect(() => {
        const completedSummary = {api, page, enrichmentDelay, isLoading: false};
        // ADR6 and ADR7 (docs/ADR.md). A unique controller identifies each visit.
        const controller = new AbortController();
        currControllerRef.current = controller;
        const isCurrent = () => currControllerRef.current === controller && !controller.signal.aborted;
        const {setPageProducts, enrichProducts} = useProductStore.getState();

        async function loadProducts() {
            const reqParams = {
                limit: PRODUCTS_PER_PAGE,
                skip: (page - 1) * PRODUCTS_PER_PAGE,
                signal: controller.signal,
            };

            async function loadProductsSummaries() {
                try {
                    const {products, total, limit} = await api.getProductsSummaries(reqParams);
                    if (!isCurrent()) return false;

                    const summaries = products.map(toProductSummary);
                    // ADR2 (docs/ADR.md). Publish the basic cards before requesting details.
                    setPageProducts(page, summaries, {total, limit});
                    setLoadState({...completedSummary, isEnriching: summaries.length > 0});
                    return summaries.length > 0;
                } catch (error) {
                    if (isCurrent()) setLoadState({...completedSummary, error});
                    return false;
                }
            }

            async function loadProductsEnrichments() {
                try {
                    const {products} = await api.getProducts({
                        ...reqParams,
                        delay: enrichmentDelay,
                    });
                    if (!isCurrent()) return;

                    enrichProducts(products.map(toProductEnrichment), {page});
                    setLoadState(completedSummary);
                } catch (enrichmentError) {
                    // ADR4 (docs/ADR.md). An enrichment error leaves the summary cards visible.
                    if (isCurrent()) setLoadState({...completedSummary, enrichmentError});
                }
            }

            const hasSummaries = await loadProductsSummaries();
            if (hasSummaries && isCurrent()) await loadProductsEnrichments();
        }

        void loadProducts();

        return () => {
            controller.abort();
            currControllerRef.current = null;
        };
    }, [api, page, enrichmentDelay]);

    const current = inputsChanged ? null : loadState;

    return {
        cancel,
        products: current && !current.isLoading && !current.error ? products ?? emptyProducts : emptyProducts,
        isLoading: current?.isLoading ?? true,
        error: current?.error,
        isEnriching: current?.isEnriching ?? false,
        enrichmentError: current?.enrichmentError,
    };
}
