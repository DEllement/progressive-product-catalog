// @vitest-environment jsdom

import React from "react";
import {cleanup, renderHook} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router";
import {afterEach, expect, test, vi} from "vitest";
import {useProductDetail} from "../../../hooks/useProductDetail.js";
import {useProductDetailPageViewModel} from "./ProductDetailPage.viewModel.js";

vi.mock("../../../hooks/useProductDetail.js");
afterEach(cleanup);

test.each([undefined, "?page=2&delay=3000"])("builds the breadcrumb with listing search %s", (listingSearch) => {
    const detail = {isLoading: true};
    vi.mocked(useProductDetail).mockReturnValue(detail);
    const entry = {pathname: "/products/42", state: {listingSearch}};
    const {result} = renderHook(useProductDetailPageViewModel, {
        wrapper: ({children}) => (
            <MemoryRouter initialEntries={[entry]}>
                <Routes>
                    <Route path="/products/:id" element={children} />
                </Routes>
            </MemoryRouter>
        ),
    });

    expect(useProductDetail).toHaveBeenCalledWith("42");
    expect(result.current).toEqual({
        id: "42",
        detail,
        breadcrumbs: [
            {label: "Home", to: "/"},
            {label: "Products", to: {pathname: "/products", search: listingSearch}},
            {label: "Product details"},
        ],
    });
});
