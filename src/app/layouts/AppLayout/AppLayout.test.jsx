// @vitest-environment jsdom

import React from "react";
import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {createMemoryRouter} from "react-router";
import {RouterProvider} from "react-router/dom";
import {afterEach, expect, test, vi} from "vitest";
import {ApiProvider} from "../../../api/ApiProvider.jsx";
import ProductListingPage from "../../pages/ProductListingPage/ProductListingPage.jsx";
import AppLayout from "./AppLayout.jsx";

afterEach(cleanup);

test("applies an enrichment delay through the URL without changing the listing page", async () => {
    const product = {id: 17, title: "Product", price: 10, thumbnail: "product.png"};
    const pending = Promise.withResolvers();
    const getSummary = vi.fn()
        .mockResolvedValue({products: [product], total: 32, limit: 16});
    const getEnrichment = vi.fn()
        .mockReturnValueOnce(pending.promise)
        .mockResolvedValue({products: [{...product, rating: 4}]});
    const router = createMemoryRouter([
        {Component: AppLayout, children: [{path: "/products", Component: ProductListingPage}]},
    ], {initialEntries: ["/products?page=2&delay=750"]});
    const api = {getProductsSummaries: getSummary, getProducts: getEnrichment};
    render(<ApiProvider api={api}><RouterProvider router={router} /></ApiProvider>);

    const input = screen.getByRole("spinbutton", {name: "Enrichment delay (ms)"});
    expect(input.value).toBe("750");
    await waitFor(() => expect(getEnrichment).toHaveBeenCalledWith(expect.objectContaining({skip: 16, delay: 750})));
    const firstSignal = getEnrichment.mock.calls[0][0].signal;

    fireEvent.change(input, {target: {value: "0"}});
    await act(async () => fireEvent.click(screen.getByRole("button", {name: "Apply"})));

    expect(router.state.location.search).toBe("?page=2&delay=0");
    expect(firstSignal.aborted).toBe(true);
    await waitFor(() => expect(getEnrichment).toHaveBeenLastCalledWith(expect.objectContaining({skip: 16, delay: 0})));
    expect(getSummary.mock.lastCall[0]).not.toHaveProperty("delay");
});
