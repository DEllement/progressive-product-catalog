// @vitest-environment jsdom

import React from "react";
import {cleanup, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import {afterEach, expect, test} from "vitest";
import {Product} from "../../../../../models/Product.ts";
import ProductCard from "./ProductCard.jsx";

const summary = {id: 1, title: "Product", price: 10, thumbnail: "thumbnail.png"};

afterEach(cleanup);

test("fills the reserved rows when the same card becomes enriched", () => {
    const product = new Product(summary);
    const {rerender} = render(<ProductCard product={product} isEnriching />, {wrapper: MemoryRouter});
    const card = screen.getByRole("article");
    const details = card.querySelector(".Product-card-details");

    expect(screen.getByRole("link", {name: summary.title}).getAttribute("href")).toBe("/products/1");
    expect(screen.getByText("$10.00")).toBeTruthy();
    expect(details.children).toHaveLength(2);
    expect(details.dataset.enriching).toBe("true");
    expect(details.textContent).toBe("");

    rerender(<ProductCard product={product.enrich({id: 1, rating: 4.5, stock: 0})} />);

    expect(screen.getByRole("article")).toBe(card);
    expect(details.dataset.enriching).toBe("false");
    expect(screen.getByText("Rating: 4.5 / 5")).toBeTruthy();
    expect(screen.getByText("Out of stock")).toBeTruthy();
});

test("clears the placeholders when enrichment stops without details", () => {
    const product = new Product(summary);
    const {rerender} = render(<ProductCard product={product} isEnriching />, {wrapper: MemoryRouter});
    const details = screen.getByRole("article").querySelector(".Product-card-details");

    rerender(<ProductCard product={product} />);

    expect(details.dataset.enriching).toBe("false");
    expect(details.children).toHaveLength(2);
    expect(details.textContent).toBe("");
});

test("leaves missing rating blank when only stock is available", () => {
    const product = new Product(summary).enrich({id: 1, stock: 3});
    render(<ProductCard product={product} />, {wrapper: MemoryRouter});

    expect(screen.getByText("3 in stock")).toBeTruthy();
    expect(screen.queryByText(/rating/i)).toBeNull();
});
