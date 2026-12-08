import {useCallback, useEffect, useRef, useState} from "react";
import {api} from "../api/fetchClient.js";
import {usePagination} from "./usePagination.js";

const PRODUCTS_PER_PAGE = 16;

export function useProductListing(page, onPageChange) {
    const [result, setResult] = useState(null);
    const [meta, setMeta] = useState();
    const activeRequest = useRef(null);
    const cancelLoading = useCallback(() => {
        activeRequest.current?.abort();
    }, []);
    const pagination = usePagination(page, meta, onPageChange, cancelLoading);

    if (result && result.page !== page) setResult(null);

    useEffect(() => {
        const controller = new AbortController();
        activeRequest.current = controller;
        const skip = (page - 1) * PRODUCTS_PER_PAGE;
        api.getSummaryPage({
            limit: PRODUCTS_PER_PAGE,
            skip,
            signal: controller.signal,
        }).then((res) => {
            if (controller.signal.aborted) return;

            const {products, total, limit} = res;

            setMeta({total, limit});

            setResult({
                page,
                products: products.map(({id, title, price, thumbnail}) => ({id, title, price, thumbnail})),
            });
        }).catch((error) => {
            if (!controller.signal.aborted)
                setResult({page, error});
        });

        return () => {
            controller.abort();
            activeRequest.current = null;
        };
    }, [page]);

    const currentResult = result?.page === page ? result : null;

    return {
        pagination,
        products: currentResult?.products ?? [],
        isLoading: currentResult === null,
        error: currentResult?.error,
    };
}
