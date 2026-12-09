import {useEffect, useState} from "react";
import {api} from "../api/fetchClient.js";
import {toFullProduct} from "../utils/productMappers.ts";

export function useProductDetail(id) {
    const [result, setResult] = useState(null);
    const current = result?.id === id ? result : null;
    if (result && result.id !== id) setResult(null);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;

        async function loadProduct() {
            try {
                // ADR9 (docs/ADR.md). A direct detail visit loads the full product in one request.
                const dto = await api.getProductById(id, {signal});
                if (!signal.aborted)
                    setResult({id, product: toFullProduct(dto)});
            } catch (error) {
                if (!signal.aborted)
                    setResult({id, error});
            }
        }

        void loadProduct();
        return () => controller.abort();
    }, [id]);

    return {
        isLoading: current === null,
        product: current?.product,
        error: current?.error
    };
}
