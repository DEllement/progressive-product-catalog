// @vitest-environment jsdom

import React from "react";
import {act, cleanup, renderHook} from "@testing-library/react";
import {MemoryRouter, useLocation, useNavigationType} from "react-router";
import {afterEach, expect, test, vi} from "vitest";
import {useProgressiveProducts} from "../../../hooks/useProgressiveProducts.js";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";

vi.mock("../../../hooks/useProgressiveProducts.js");
afterEach(() => {
    cleanup();
    vi.resetAllMocks();
});

function renderViewModel(entry) {
    return renderHook(() => ({
        viewModel: useProductListingPageViewModel(),
        location: useLocation(),
        navigationType: useNavigationType(),
    }), {wrapper: ({children}) => <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>});
}

test("passes route settings to the loader and clears simulation from the retry URL", () => {
    const listing = {products: []};
    vi.mocked(useProgressiveProducts).mockReturnValue(listing);
    const {result} = renderViewModel("/products?page=2&delay=3000&enrichmentError=1");

    expect(useProgressiveProducts).toHaveBeenLastCalledWith(2, expect.any(Function), 3000, true);
    expect(result.current.viewModel).toEqual({
        listing,
        breadcrumbs: [{label: "Home", to: "/"}, {label: "Products"}],
        listingSearch: "?page=2&delay=3000&enrichmentError=1",
        retryTo: {search: "page=2&delay=3000"},
    });
});

test("falls back to page 1 and preserves other query parameters during navigation", () => {
    vi.mocked(useProgressiveProducts).mockReturnValue({products: []});
    const {result} = renderViewModel("/products?page=-2&delay=3000");
    expect(useProgressiveProducts).toHaveBeenLastCalledWith(1, expect.any(Function), 3000, false);

    act(() => vi.mocked(useProgressiveProducts).mock.lastCall[1](3));
    expect(result.current.location.search).toBe("?page=3&delay=3000");
    expect(result.current.navigationType).toBe("PUSH");

    act(() => vi.mocked(useProgressiveProducts).mock.lastCall[1](2, "correction"));
    expect(result.current.location.search).toBe("?page=2&delay=3000");
    expect(result.current.navigationType).toBe("REPLACE");
});
