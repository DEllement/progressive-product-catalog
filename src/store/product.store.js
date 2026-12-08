import {create} from "zustand";
import {LoadingStatus} from "../models/enums.ts";

const initialListing = {
    requestId: null,
    page: null,
    meta: undefined,
    products: [],
    status: LoadingStatus.IDLE,
    error: undefined,
    enrichmentStatus: LoadingStatus.IDLE,
    enrichmentError: undefined,
};

export const useZustandProductStore = create((set) => {
    function update(requestId, changes) {
        // ADR7 (docs/ADR.md). Returning to the same page still starts a new request.
        set((current) => current.requestId === requestId ? changes : current);
    }

    return {
        ...initialListing,
        detail: null,

        startDetail: (id) => {
            const requestId = Symbol();
            set({detail: {id, requestId, result: null}});
            return requestId;
        },
        showDetailResult: (requestId, result) => {
            set((current) => current.detail?.requestId === requestId
                ? {detail: {...current.detail, result}}
                : current);
        },
        clearDetail: (requestId) => {
            set((current) => current.detail?.requestId === requestId ? {detail: null} : current);
        },

        reset: () => set(initialListing),
        startPage: (page) => {
            const requestId = Symbol();
            set({
                page,
                requestId,
                products: [],
                status: LoadingStatus.LOADING,
                error: undefined,
                enrichmentStatus: LoadingStatus.IDLE,
                enrichmentError: undefined,
            });
            return requestId;
        },
        showSummary: (requestId, {products, total, limit}) => {
            update(requestId, {
                meta: {total, limit},
                products,
                status: LoadingStatus.SUCCESS,
                enrichmentStatus: products.length > 0 ? LoadingStatus.LOADING : LoadingStatus.IDLE,
            });
        },
        showEnrichment: (requestId, products) => {
            update(requestId, {products, enrichmentStatus: LoadingStatus.SUCCESS});
        },
        showSummaryError: (requestId, error) => {
            update(requestId, {status: LoadingStatus.ERROR, error});
        },
        showEnrichmentError: (requestId, error) => {
            update(requestId, {enrichmentStatus: LoadingStatus.ERROR, enrichmentError: error});
        },
    };
});
