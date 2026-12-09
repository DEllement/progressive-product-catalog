import {beforeEach, describe, expect, test} from "vitest";
import {LoadingStatus} from "../models/enums.ts";
import {useZustandProductStore as store} from "./product.store.js";

const summary = {id: 1, title: "First product", price: 10, thumbnail: "first.png"};
const summaryPage = {products: [summary], total: 17, limit: 16};

beforeEach(() => {
    store.getState().reset();
});

describe("Zustand product store", () => {
    test("starts idle and tracks summary and enrichment separately", () => {
        const {beginListingLoad, setSummary, setEnrichment} = store.getState();
        expect(store.getState()).toMatchObject({
            products: [],
            status: LoadingStatus.IDLE,
            enrichmentStatus: LoadingStatus.IDLE,
        });

        const requestId = beginListingLoad(1);
        expect(store.getState()).toMatchObject({page: 1, requestId, status: LoadingStatus.LOADING});

        setSummary(requestId, summaryPage);
        expect(store.getState()).toMatchObject({
            products: [summary],
            meta: {total: 17, limit: 16},
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.LOADING,
        });

        const enriched = {...summary, rating: 4.5};
        setEnrichment(requestId, [enriched]);
        expect(store.getState()).toMatchObject({
            products: [enriched],
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.SUCCESS,
        });
    });

    test("leaves enrichment idle for an empty summary", () => {
        const {beginListingLoad, setSummary} = store.getState();
        setSummary(beginListingLoad(1), {products: [], total: 0, limit: 16});

        expect(store.getState()).toMatchObject({
            products: [],
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.IDLE,
        });
    });

    test("records a summary failure separately from enrichment", () => {
        const {beginListingLoad, setSummaryError} = store.getState();
        const error = new Error("Summary unavailable");
        setSummaryError(beginListingLoad(1), error);

        expect(store.getState()).toMatchObject({
            error,
            status: LoadingStatus.ERROR,
            enrichmentStatus: LoadingStatus.IDLE,
            enrichmentError: undefined,
        });
    });

    test("keeps the summary visible if enrichment fails and clears errors on navigation", () => {
        const {beginListingLoad, setSummary, setEnrichmentError} = store.getState();
        const requestId = beginListingLoad(1);
        const enrichmentError = new Error("Enrichment unavailable");
        setSummary(requestId, summaryPage);
        setEnrichmentError(requestId, enrichmentError);

        expect(store.getState()).toMatchObject({
            products: [summary],
            status: LoadingStatus.SUCCESS,
            error: undefined,
            enrichmentStatus: LoadingStatus.ERROR,
            enrichmentError,
        });

        beginListingLoad(2);
        expect(store.getState()).toMatchObject({
            page: 2,
            meta: {total: 17, limit: 16},
            products: [],
            status: LoadingStatus.LOADING,
            enrichmentStatus: LoadingStatus.IDLE,
            enrichmentError: undefined,
        });
    });

    test("ignores stale responses and errors after navigating page 1 → 2 → 1", () => {
        const {beginListingLoad, setSummary, setEnrichment, setSummaryError, setEnrichmentError} = store.getState();
        const abandonedId = beginListingLoad(1);
        beginListingLoad(2);
        const activeId = beginListingLoad(1);
        const currentProduct = {...summary, rating: 5};
        setSummary(activeId, summaryPage);
        setEnrichment(activeId, [currentProduct]);
        const currentState = store.getState();

        setSummary(abandonedId, {products: [], total: 0, limit: 16});
        setEnrichment(abandonedId, [{...summary, rating: 1}]);
        setSummaryError(abandonedId, new Error("Late summary error"));
        setEnrichmentError(abandonedId, new Error("Late enrichment error"));

        expect(activeId).not.toBe(abandonedId);
        expect(store.getState()).toBe(currentState);
    });
});
