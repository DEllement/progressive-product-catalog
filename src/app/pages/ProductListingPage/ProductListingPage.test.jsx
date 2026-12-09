// @vitest-environment jsdom

import React from "react";
import {cleanup, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import {afterEach, expect, test, vi} from "vitest";
import {Product} from "../../../models/Product.ts";
import ProductListingPage from "./ProductListingPage.jsx";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";

vi.mock("./ProductListingPage.viewModel.js");
afterEach(cleanup);

test("keeps the cards visible and links to retry when enrichment fails", () => {
    const product = new Product({id: 42, title: "Running shoes", price: 70, thumbnail: "shoes.png"});
    vi.mocked(useProductListingPageViewModel).mockReturnValue({
        listing: {
            products: [product],
            pagination: {page: 2},
            enrichmentError: new Error("Unavailable"),
        },
        breadcrumbs: [{label: "Home", to: "/"}, {label: "Products"}],
        listingSearch: "?page=2&delay=3000&enrichmentError=1",
        retryTo: {search: "page=2&delay=3000"},
    });

    render(
        <MemoryRouter initialEntries={["/products?page=2&delay=3000&enrichmentError=1"]}>
            <ProductListingPage />
        </MemoryRouter>,
    );

    expect(screen.getByRole("link", {name: product.title})).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Some product details couldn’t load.");
    expect(screen.getByRole("link", {name: "Try again"}).getAttribute("href")).toBe("/products?page=2&delay=3000");
});
