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

        reset: () => set(initialListing),
        beginListingLoad: (page) => {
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
        setSummary: (requestId, {products, total, limit}) => {
            update(requestId, {
                meta: {total, limit},
                products,
                status: LoadingStatus.SUCCESS,
                enrichmentStatus: products.length > 0 ? LoadingStatus.LOADING : LoadingStatus.IDLE,
            });
        },
        setEnrichment: (requestId, products) => {
            update(requestId, {products, enrichmentStatus: LoadingStatus.SUCCESS});
        },
        setSummaryError: (requestId, error) => {
            update(requestId, {status: LoadingStatus.ERROR, error});
        },
        setEnrichmentError: (requestId, error) => {
            update(requestId, {enrichmentStatus: LoadingStatus.ERROR, enrichmentError: error});
        },
    };
});
