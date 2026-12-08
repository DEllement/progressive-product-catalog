// @vitest-environment jsdom

import {act, cleanup, renderHook, waitFor} from "@testing-library/react";
import {afterEach, expect, test, vi} from "vitest";
import {api} from "../api/fetchClient.js";
import {useProductListing} from "./useProductListing.js";

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

test("requests a page correction from the returned product count", async () => {
    const getSummaryPage = vi.spyOn(api, "getSummaryPage").mockResolvedValue({
        products: [],
        total: 17,
        limit: 16,
    });
    const onPageChange = vi.fn();
    renderHook(() => useProductListing(3, onPageChange));

    await waitFor(() => expect(onPageChange).toHaveBeenCalledWith(2, "correction"));

    expect(getSummaryPage).toHaveBeenCalledWith({limit: 16, skip: 32, signal: expect.any(AbortSignal)});
});

test("aborts the active request before reporting a page change", async () => {
    const {promise, resolve} = Promise.withResolvers();
    const getSummaryPage = vi.spyOn(api, "getSummaryPage").mockReturnValue(promise);
    const onPageChange = vi.fn(() => {
        expect(getSummaryPage.mock.calls[0][0].signal.aborted).toBe(true);
    });
    const {result} = renderHook(() => useProductListing(2, onPageChange));

    act(() => result.current.pagination.previousPage());
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(1);

    await act(async () => {
        resolve({products: [{id: 17}], total: 17, limit: 16});
    });
    expect(result.current.products).toEqual([]);
});

test("finishes loading page 1 for an empty catalog", async () => {
    vi.spyOn(api, "getSummaryPage").mockResolvedValue({products: [], total: 0, limit: 16});
    const onPageChange = vi.fn();
    const {result} = renderHook(() => useProductListing(1, onPageChange));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.products).toEqual([]);
    expect(onPageChange).not.toHaveBeenCalled();
});
