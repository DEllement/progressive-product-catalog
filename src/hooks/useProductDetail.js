import {useEffect} from "react";
import {api} from "../api/fetchClient.js";
import {selectDetail} from "../store/product.selectors.js";
import {useZustandProductStore} from "../store/product.store.js";
import {toFullProduct} from "../utils/productMappers.ts";

export function useProductDetail(id) {
    const detail = useZustandProductStore(selectDetail);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        const {startDetail, showDetailResult, clearDetail} = useZustandProductStore.getState();
        const requestId = startDetail(id);

        async function loadProduct() {
            try {
                // ADR9 (docs/ADR.md). A direct detail visit loads the full product in one request.
                const dto = await api.getProductById(id, {signal});
                if (!signal.aborted) showDetailResult(requestId, {product: toFullProduct(dto)});
            } catch (error) {
                if (!signal.aborted) showDetailResult(requestId, {error});
            }
        }

        void loadProduct();
        return () => {
            controller.abort();
            clearDetail(requestId);
        };
    }, [id]);

    const result = detail?.id === id ? detail?.result : null;
    return {isLoading: result == null, product: result?.product, error: result?.error};
}
