// @vitest-environment jsdom

import React from "react";
import {act, cleanup, fireEvent, render, screen, within} from "@testing-library/react";
import {createMemoryRouter} from "react-router";
import {RouterProvider} from "react-router/dom";
import {afterEach, beforeEach, expect, test, vi} from "vitest";
import {ApiProvider} from "../../../api/ApiProvider.jsx";
import {Product} from "../../../models/Product.ts";
import {useProductStore} from "../../../store/product.store.js";
import AppLayout from "../../layouts/AppLayout/AppLayout.jsx";
import ProductListingPage from "../ProductListingPage/ProductListingPage.jsx";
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

let api;

beforeEach(() => {
    api = {getProductsSummaries: vi.fn(), getProducts: vi.fn(), getProductById: vi.fn()};
});

function renderCatalog(initialEntries, listing = <h1>Products</h1>) {
    const router = createMemoryRouter([
        {
            Component: AppLayout,
            children: [
                {path: "/products", element: listing},
                {path: "/products/:id", Component: ProductDetailPage},
            ],
        },
    ], {initialEntries});

    render(<ApiProvider api={api}><RouterProvider router={router} /></ApiProvider>);
    return router;
}

afterEach(() => {
    cleanup();
    useProductStore.setState(useProductStore.getInitialState(), true);
});

test("shows a cached summary while fetching full product details", async () => {
    const summary = new Product({id: dto.id, title: dto.title, price: dto.price, thumbnail: "cached.png"});
    useProductStore.getState().setPageProducts(2, [summary], {total: 32, limit: 16});
    const request = Promise.withResolvers();
    const getProduct = api.getProductById.mockReturnValue(request.promise);
    renderCatalog(["/products/42"]);

    expect(screen.getByRole("heading", {name: dto.title})).toBeTruthy();
    expect(screen.getByRole("img", {name: dto.title}).getAttribute("src")).toBe("cached.png");
    expect(screen.getByRole("status").textContent).toBe("Loading product details…");
    expect(getProduct).toHaveBeenCalledExactlyOnceWith("42", {signal: expect.any(AbortSignal)});

    await act(async () => request.resolve(dto));

    expect(screen.getByText(dto.description)).toBeTruthy();
    expect(screen.getByRole("img", {name: dto.title}).getAttribute("src")).toBe(dto.images[0]);
    expect(screen.queryByRole("status")).toBeNull();
});

test("renders a direct visit from a single full-product response", async () => {
    const request = Promise.withResolvers();
    const getProduct = api.getProductById.mockReturnValue(request.promise);
    const getSummary = api.getProductsSummaries;
    const getEnrichment = api.getProducts;
    renderCatalog(["/products/42"]);

    const breadcrumb = within(screen.getByRole("navigation", {name: "Breadcrumb"}));
    expect(breadcrumb.getByRole("link", {name: "Products"}).getAttribute("href")).toBe("/products");
    const header = within(screen.getByRole("banner"));
    const footer = within(screen.getByRole("contentinfo"));
    expect(header.getByRole("link", {name: "Progressive Product Catalog"}).getAttribute("href")).toBe("/");
    expect(footer.getByRole("link", {name: "Progressive Product Catalog"}).getAttribute("href")).toBe("/");
    expect(footer.getByRole("link", {name: "DummyJSON"})).toBeTruthy();
    expect(footer.getByText(`Created by ${new Date().getFullYear()} @Dany Ellement`)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Loading product…");
    const page = screen.getByRole("main");
    expect(page.querySelector(".ProductDetailPage-image.ProductDetailPage-placeholder")).toBeTruthy();
    expect(page.querySelectorAll(".ProductDetailPage-placeholder-copy > div")).toHaveLength(4);
    await act(async () => request.resolve(dto));

    expect(page.querySelector(".ProductDetailPage-placeholder")).toBeNull();
    expect(screen.getByRole("heading", {name: dto.title})).toBeTruthy();
    expect(screen.getByText(dto.description)).toBeTruthy();
    expect(screen.getByRole("img", {name: dto.title}).getAttribute("src")).toBe(dto.images[0]);
    expect(screen.getByText("$70.00")).toBeTruthy();
    expect(screen.getByText("Out of stock")).toBeTruthy();
    expect(getProduct).toHaveBeenCalledExactlyOnceWith("42", {signal: expect.any(AbortSignal)});
    expect(getSummary).not.toHaveBeenCalled();
    expect(getEnrichment).not.toHaveBeenCalled();
});

test("shows an error when the full product request fails", async () => {
    api.getProductById.mockRejectedValue(new Error("Unavailable"));
    renderCatalog(["/products/42"]);

    expect((await screen.findByRole("alert")).textContent).toBe("Couldn’t load this product.");
});

test("cancels a replaced detail request and keeps the listing page in history", async () => {
    const firstRequest = Promise.withResolvers();
    const nextRequest = Promise.withResolvers();
    const getProduct = api.getProductById
        .mockReturnValueOnce(firstRequest.promise)
        .mockReturnValueOnce(nextRequest.promise);
    const router = renderCatalog(["/products?page=2", "/products/42"]);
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

test("the detail breadcrumb returns to the listing page opened by the shopper", async () => {
    api.getProductsSummaries.mockResolvedValue({
        products: [{id: dto.id, title: dto.title, price: dto.price, thumbnail: dto.images[0]}],
        total: 32,
        limit: 16,
    });
    api.getProducts.mockResolvedValue({products: [dto]});
    api.getProductById.mockResolvedValue(dto);
    const router = renderCatalog(["/products?page=2"], <ProductListingPage />);
    const cardLink = await screen.findByRole("link", {name: dto.title});
    const listingBreadcrumb = within(screen.getByRole("navigation", {name: "Breadcrumb"}));
    expect(listingBreadcrumb.getByRole("link", {name: "Home"}).getAttribute("href")).toBe("/");
    expect(listingBreadcrumb.getByRole("listitem", {current: "page"}).textContent).toBe("/Products");

    await act(async () => fireEvent.click(cardLink));
    const breadcrumb = within(screen.getByRole("navigation", {name: "Breadcrumb"}));
    const listingLink = breadcrumb.getByRole("link", {name: "Products"});
    expect(listingLink.getAttribute("href")).toBe("/products?page=2");

    await act(async () => fireEvent.click(listingLink));
    expect(router.state.location).toMatchObject({pathname: "/products", search: "?page=2"});
    expect(screen.getByRole("heading", {name: "Products", level: 1})).toBeTruthy();
});
