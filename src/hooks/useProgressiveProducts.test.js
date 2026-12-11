// @vitest-environment jsdom

import {act, cleanup, renderHook, waitFor} from "@testing-library/react";
import {afterEach, beforeEach, expect, test, vi} from "vitest";
import {api} from "../api/fetchClient.js";
import {useProductStore} from "../store/product.store.js";
import {useProgressiveProducts} from "./useProgressiveProducts.js";

const summary = {id: 1, title: "Product", price: 10, thumbnail: "product.png"};

beforeEach(() => {
    useProductStore.setState(useProductStore.getInitialState(), true);
    vi.spyOn(api, "getProducts").mockResolvedValue({products: []});
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

test("can cancel the active request before navigation", async () => {
    const {promise, resolve} = Promise.withResolvers();
    const getProductsSummaries = vi.spyOn(api, "getProductsSummaries").mockReturnValue(promise);
    const {result} = renderHook(() => useProgressiveProducts(2));

    act(() => result.current.cancel());
    expect(getProductsSummaries.mock.calls[0][0].signal.aborted).toBe(true);

    await act(async () => {
        resolve({products: [{id: 17}], total: 17, limit: 16});
    });
    expect(result.current.products).toEqual([]);
});

test("ignores both abandoned summaries after navigating page 1 → 2 → 1", async () => {
    const firstRequest = Promise.withResolvers();
    const secondRequest = Promise.withResolvers();
    const currentProduct = {...summary, title: "Current page 1 product"};
    const getProductsSummaries = vi.spyOn(api, "getProductsSummaries")
        .mockReturnValueOnce(firstRequest.promise)
        .mockReturnValueOnce(secondRequest.promise)
        .mockResolvedValueOnce({products: [currentProduct], total: 17, limit: 16});
    const {result, rerender} = renderHook(({page}) => useProgressiveProducts(page), {
        initialProps: {page: 1},
    });

    rerender({page: 2});
    expect(getProductsSummaries.mock.calls[0][0].signal.aborted).toBe(true);
    expect(result.current.products).toEqual([]);

    rerender({page: 1});
    expect(getProductsSummaries.mock.calls[1][0].signal.aborted).toBe(true);
    await waitFor(() => expect(result.current.products).toEqual([currentProduct]));

    // Resolve the mocks even though they were aborted, to exercise the late-response guard.
    await act(async () => {
        secondRequest.resolve({products: [{...summary, id: 17}], total: 17, limit: 16});
        firstRequest.resolve({products: [{...summary, title: "Old page 1 product"}], total: 17, limit: 16});
    });

    expect(result.current.products).toEqual([currentProduct]);
    expect(api.getProducts).toHaveBeenCalledExactlyOnceWith({
        ...getProductsSummaries.mock.calls[2][0],
        delay: 1000,
    });
});

test("finishes loading page 1 for an empty catalog", async () => {
    vi.spyOn(api, "getProductsSummaries").mockResolvedValue({products: [], total: 0, limit: 16});
    const {result} = renderHook(() => useProgressiveProducts(1));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.products).toEqual([]);
    expect(api.getProducts).not.toHaveBeenCalled();
});

test("publishes the basic list while enrichment is pending and merges by ID", async () => {
    const enrichment = Promise.withResolvers();
    const secondSummary = {...summary, id: 2, title: "Second product"};
    const unmatchedSummary = {...summary, id: 3, title: "Unmatched product"};
    const getProductsSummaries = vi.spyOn(api, "getProductsSummaries").mockResolvedValue({
        products: [summary, secondSummary, unmatchedSummary],
        total: 17,
        limit: 16,
    });
    vi.mocked(api.getProducts).mockReturnValue(enrichment.promise);
    const {result} = renderHook(() => useProgressiveProducts(2));

    await waitFor(() => expect(result.current.isEnriching).toBe(true));
    const basicProducts = result.current.products;
    expect(basicProducts).toEqual([summary, secondSummary, unmatchedSummary]);
    expect(result.current.isLoading).toBe(false);
    expect(api.getProducts).toHaveBeenCalledExactlyOnceWith({
        ...getProductsSummaries.mock.calls[0][0],
        delay: 1000,
    });

    await act(async () => {
        enrichment.resolve({
            products: [
                {id: 2, rating: 3},
                {id: 99, rating: 1},
                {...summary, title: "Changed title", price: 20, thumbnail: "other.png", rating: 4.5},
                {id: 2, rating: 5},
            ],
        });
    });

    expect(result.current.isEnriching).toBe(false);
    expect(result.current.products).toEqual([
        expect.objectContaining({...summary, rating: 4.5}),
        expect.objectContaining({...secondSummary, rating: 5}),
        unmatchedSummary,
    ]);
    expect(result.current.products[2]).toBe(basicProducts[2]);
});

test("reports a summary failure without requesting enrichment", async () => {
    const error = new Error("Summary unavailable");
    vi.spyOn(api, "getProductsSummaries").mockRejectedValue(error);
    const {result} = renderHook(() => useProgressiveProducts(1));

    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.enrichmentError).toBeUndefined();
    expect(api.getProducts).not.toHaveBeenCalled();
});

test("keeps the basic list when enrichment fails", async () => {
    const error = new Error("Enrichment unavailable");
    vi.spyOn(api, "getProductsSummaries").mockResolvedValue({products: [summary], total: 1, limit: 16});
    vi.mocked(api.getProducts).mockRejectedValue(error);
    const {result} = renderHook(() => useProgressiveProducts(1));

    await waitFor(() => expect(result.current.enrichmentError).toBe(error));
    expect(result.current.isEnriching).toBe(false);
    expect(result.current.error).toBeUndefined();
    expect(result.current.products).toEqual([summary]);
});

test("aborts enrichment and retains the cached summary on unmount", async () => {
    const enrichment = Promise.withResolvers();
    vi.spyOn(api, "getProductsSummaries").mockResolvedValue({products: [summary], total: 1, limit: 16});
    vi.mocked(api.getProducts).mockReturnValue(enrichment.promise);
    const {result, unmount} = renderHook(() => useProgressiveProducts(1));

    await waitFor(() => expect(result.current.isEnriching).toBe(true));
    const {signal} = vi.mocked(api.getProducts).mock.calls[0][0];

    unmount();
    expect(signal.aborted).toBe(true);
    await act(async () => {
        enrichment.resolve({products: [{id: 1, rating: 5}]});
    });
    expect(useProductStore.getState().productsList[1]).toEqual([summary]);
});

test("ignores enrichment from the first visit after navigating page 1 → 2 → 1", async () => {
    const abandoned = Promise.withResolvers();
    vi.spyOn(api, "getProductsSummaries").mockImplementation(async ({skip}) => ({
        products: [{...summary, id: skip + 1}],
        total: 17,
        limit: 16,
    }));
    const getProducts = vi.mocked(api.getProducts)
        .mockReturnValueOnce(abandoned.promise)
        .mockResolvedValueOnce({products: [{id: 17, rating: 3}]})
        .mockResolvedValueOnce({products: [{id: 1, rating: 5}]});
    const {result, rerender} = renderHook(({page}) => useProgressiveProducts(page), {
        initialProps: {page: 1},
    });

    await waitFor(() => expect(result.current.isEnriching).toBe(true));
    const oldSignal = getProducts.mock.calls[0][0].signal;
    rerender({page: 2});
    expect(oldSignal.aborted).toBe(true);
    await waitFor(() => expect(result.current.products[0]).toMatchObject({id: 17, rating: 3}));

    rerender({page: 1});
    await waitFor(() => expect(result.current.products[0]).toMatchObject({id: 1, rating: 5}));
    await act(async () => {
        abandoned.resolve({products: [{id: 1, rating: 2}]});
    });

    expect(result.current.products).toEqual([expect.objectContaining({id: 1, rating: 5})]);
});

test("waits for a fresh summary when revisiting a cached page", async () => {
    const request = Promise.withResolvers();
    const currentProduct = {...summary, title: "Fresh summary"};
    useProductStore.getState().setPageProducts(1, [{...summary, rating: 5}], {total: 1, limit: 16});
    const getProductsSummaries = vi.spyOn(api, "getProductsSummaries").mockReturnValue(request.promise);
    const {result} = renderHook(() => useProgressiveProducts(1));

    expect(getProductsSummaries).toHaveBeenCalledOnce();
    expect(result.current.isLoading).toBe(true);
    expect(result.current.products).toEqual([]);

    await act(async () => {
        request.resolve({products: [currentProduct], total: 1, limit: 16});
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.products).toEqual([currentProduct]);
});
