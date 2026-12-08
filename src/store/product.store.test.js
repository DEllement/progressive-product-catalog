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
        const {startPage, showSummary, showEnrichment} = store.getState();
        expect(store.getState()).toMatchObject({
            products: [],
            status: LoadingStatus.IDLE,
            enrichmentStatus: LoadingStatus.IDLE,
        });

        const requestId = startPage(1);
        expect(store.getState()).toMatchObject({page: 1, requestId, status: LoadingStatus.LOADING});

        showSummary(requestId, summaryPage);
        expect(store.getState()).toMatchObject({
            products: [summary],
            meta: {total: 17, limit: 16},
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.LOADING,
        });

        const enriched = {...summary, rating: 4.5};
        showEnrichment(requestId, [enriched]);
        expect(store.getState()).toMatchObject({
            products: [enriched],
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.SUCCESS,
        });
    });

    test("leaves enrichment idle for an empty summary", () => {
        const {startPage, showSummary} = store.getState();
        showSummary(startPage(1), {products: [], total: 0, limit: 16});

        expect(store.getState()).toMatchObject({
            products: [],
            status: LoadingStatus.SUCCESS,
            enrichmentStatus: LoadingStatus.IDLE,
        });
    });

    test("records a summary failure separately from enrichment", () => {
        const {startPage, showSummaryError} = store.getState();
        const error = new Error("Summary unavailable");
        showSummaryError(startPage(1), error);

        expect(store.getState()).toMatchObject({
            error,
            status: LoadingStatus.ERROR,
            enrichmentStatus: LoadingStatus.IDLE,
            enrichmentError: undefined,
        });
    });

    test("keeps the summary visible if enrichment fails and clears errors on navigation", () => {
        const {startPage, showSummary, showEnrichmentError} = store.getState();
        const requestId = startPage(1);
        const enrichmentError = new Error("Enrichment unavailable");
        showSummary(requestId, summaryPage);
        showEnrichmentError(requestId, enrichmentError);

        expect(store.getState()).toMatchObject({
            products: [summary],
            status: LoadingStatus.SUCCESS,
            error: undefined,
            enrichmentStatus: LoadingStatus.ERROR,
            enrichmentError,
        });

        startPage(2);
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
        const {startPage, showSummary, showEnrichment, showSummaryError, showEnrichmentError} = store.getState();
        const abandonedId = startPage(1);
        startPage(2);
        const activeId = startPage(1);
        const currentProduct = {...summary, rating: 5};
        showSummary(activeId, summaryPage);
        showEnrichment(activeId, [currentProduct]);
        const currentState = store.getState();

        showSummary(abandonedId, {products: [], total: 0, limit: 16});
        showEnrichment(abandonedId, [{...summary, rating: 1}]);
        showSummaryError(abandonedId, new Error("Late summary error"));
        showEnrichmentError(abandonedId, new Error("Late enrichment error"));

        expect(activeId).not.toBe(abandonedId);
        expect(store.getState()).toBe(currentState);
    });
});
