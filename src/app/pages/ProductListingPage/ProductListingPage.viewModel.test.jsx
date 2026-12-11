// @vitest-environment jsdom

import React from "react";
import {act, cleanup, renderHook} from "@testing-library/react";
import {MemoryRouter, useLocation, useNavigationType} from "react-router";
import {afterEach, expect, test, vi} from "vitest";
import {useProgressiveProducts} from "../../../hooks/useProgressiveProducts.js";
import {useProductStore} from "../../../store/product.store.js";
import {Product} from "../../../models/Product.ts";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";

vi.mock("../../../hooks/useProgressiveProducts.js");
afterEach(() => {
    cleanup();
    vi.resetAllMocks();
    useProductStore.setState(useProductStore.getInitialState(), true);
});

function renderViewModel(entry) {
    return renderHook(() => ({
        viewModel: useProductListingPageViewModel(),
        location: useLocation(),
        navigationType: useNavigationType(),
    }), {wrapper: ({children}) => <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>});
}

test("simulates the enrichment error in the page and clears it from the retry URL", () => {
    const summary = new Product({id: 1, title: "Example", price: 10, thumbnail: "example.webp"});
    const enriched = summary.enrich({id: 1, rating: 5});
    vi.mocked(useProgressiveProducts).mockReturnValue({products: [enriched], cancel: vi.fn()});
    const {result} = renderViewModel("/products?page=2&delay=3000&enrichmentError=1");

    expect(useProgressiveProducts).toHaveBeenLastCalledWith(2, 3000);
    expect(result.current.viewModel).toEqual({
        products: [summary],
        enrichmentError: expect.any(Error),
        pagination: expect.objectContaining({page: 2}),
        breadcrumbs: [{label: "Home", to: "/"}, {label: "Products"}],
        search: "?page=2&delay=3000&enrichmentError=1",
        retryTo: {search: "page=2&delay=3000"},
    });
});

test("falls back to page 1 and preserves other query parameters during navigation", () => {
    const cancel = vi.fn();
    vi.mocked(useProgressiveProducts).mockReturnValue({products: [], cancel});
    useProductStore.getState().setPageProducts(1, [], {total: 48, limit: 16});
    const {result} = renderViewModel("/products?page=-2&delay=3000");
    expect(useProgressiveProducts).toHaveBeenLastCalledWith(1, 3000);

    cancel.mockImplementationOnce(() => expect(result.current.location.search).toBe("?page=-2&delay=3000"));
    act(() => result.current.viewModel.pagination.nextPage());
    expect(result.current.location.search).toBe("?page=2&delay=3000");
    expect(result.current.navigationType).toBe("PUSH");

    cancel.mockImplementationOnce(() => expect(result.current.location.search).toBe("?page=2&delay=3000"));
    act(() => useProductStore.getState().setPageProducts(2, [], {total: 16, limit: 16}));
    expect(result.current.location.search).toBe("?page=1&delay=3000");
    expect(result.current.navigationType).toBe("REPLACE");
    expect(cancel).toHaveBeenCalledTimes(2);
});
