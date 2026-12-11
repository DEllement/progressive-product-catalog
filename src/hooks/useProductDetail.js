import {useEffect, useState} from "react";
import {useApi} from "../api/ApiProvider.jsx";
import {selectProductById} from "../store/product.selectors.js";
import {useProductStore} from "../store/product.store.js";
import {toFullProduct} from "../utils/productMappers.ts";

export function useProductDetail(id) {
    const api = useApi();
    const cachedProduct = useProductStore(selectProductById(Number(id)));
    const [result, setResult] = useState(null);
    const current = result && result.id === id && result.api === api ? result : null;
    if (result && !current) setResult(null);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;

        async function loadProduct() {
            try {
                // ADR9 (docs/ADR.md). Refresh the full product on every detail visit.
                const dto = await api.getProductById(id, {signal});
                if (!signal.aborted)
                    setResult({api, id, product: toFullProduct(dto)});
            } catch (error) {
                if (!signal.aborted)
                    setResult({api, id, error});
            }
        }

        void loadProduct();
        return () => controller.abort();
    }, [api, id]);

    return {
        isLoading: current === null,
        product: current?.product ?? cachedProduct,
        error: current?.error
    };
}
