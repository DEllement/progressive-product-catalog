// @vitest-environment jsdom

import React from "react";
import {act, cleanup, render, screen} from "@testing-library/react";
import {createMemoryRouter} from "react-router";
import {RouterProvider} from "react-router/dom";
import {afterEach, expect, test, vi} from "vitest";
import {api} from "../../../api/fetchClient.js";
import ProductDetailPage from "./ProductDetailPage.jsx";

const dto = {
    id: 42,
    title: "Running shoes",
    price: 70,
    description: "A lightweight pair of shoes.",
    images: ["shoes.png"],
    rating: 4.5,
    stock: 0,
};

function renderDetail(initialEntries) {
    const router = createMemoryRouter([
        {path: "/products", element: <h1>Products</h1>},
        {path: "/products/:id", Component: ProductDetailPage},
    ], {initialEntries});

    render(<RouterProvider router={router} />);
    return router;
}

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

test("renders a direct visit from a single full-product response", async () => {
    const request = Promise.withResolvers();
    const getProduct = vi.spyOn(api, "getProductById").mockReturnValue(request.promise);
    const getSummary = vi.spyOn(api, "getSummaryPage");
    const getEnrichment = vi.spyOn(api, "getEnrichmentPage");
    renderDetail(["/products/42"]);

    expect(screen.getByRole("status").textContent).toBe("Loading product…");
    const page = screen.getByRole("main");
    expect(page.querySelector(".ProductDetailPage-image.ProductDetailPage-placeholder")).toBeTruthy();
    expect(page.querySelectorAll(".ProductDetailPage-placeholder-copy > div")).toHaveLength(4);
    await act(async () => request.resolve(dto));

    expect(page.querySelector(".ProductDetailPage-placeholder")).toBeNull();
    expect(screen.getByRole("heading", {name: dto.title})).toBeTruthy();
    expect(screen.getByText(dto.description)).toBeTruthy();
    expect(screen.getByRole("img", {name: dto.title}).getAttribute("src")).toBe(dto.images[0]);
    expect(screen.getByText("0")).toBeTruthy();
    expect(getProduct).toHaveBeenCalledExactlyOnceWith("42", {signal: expect.any(AbortSignal)});
    expect(getSummary).not.toHaveBeenCalled();
    expect(getEnrichment).not.toHaveBeenCalled();
});

test("shows an error when the full product request fails", async () => {
    vi.spyOn(api, "getProductById").mockRejectedValue(new Error("Unavailable"));
    renderDetail(["/products/42"]);

    expect((await screen.findByRole("alert")).textContent).toBe("Couldn’t load this product.");
});

test("cancels a replaced detail request and keeps the listing page in history", async () => {
    const firstRequest = Promise.withResolvers();
    const nextRequest = Promise.withResolvers();
    const getProduct = vi.spyOn(api, "getProductById")
        .mockReturnValueOnce(firstRequest.promise)
        .mockReturnValueOnce(nextRequest.promise);
    const router = renderDetail(["/products?page=2", "/products/42"]);
    const firstSignal = getProduct.mock.calls[0][1].signal;

    await act(async () => router.navigate("/products/43"));
    expect(firstSignal.aborted).toBe(true);

    await act(async () => firstRequest.resolve(dto));
    expect(screen.queryByRole("heading", {name: dto.title})).toBeNull();
    expect(screen.getByRole("status")).toBeTruthy();

    await act(async () => router.navigate(-2));
    expect(getProduct.mock.calls[1][1].signal.aborted).toBe(true);
    expect(router.state.location.search).toBe("?page=2");
    expect(screen.getByRole("heading", {name: "Products"})).toBeTruthy();
});
