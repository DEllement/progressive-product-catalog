// @vitest-environment jsdom

import React from "react";
import {cleanup, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import {afterEach, expect, test} from "vitest";
import {Product} from "../../../../../models/Product.ts";
import ProductGrid from "./ProductGrid.jsx";

afterEach(cleanup);

test("replaces 16 non-interactive placeholders with real product cards", () => {
    const {container, rerender} = render(<ProductGrid products={[]} isLoading />, {wrapper: MemoryRouter});
    const skeletons = container.querySelector(".Product-grid");

    expect(skeletons.children).toHaveLength(16);
    expect(skeletons.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("link")).toBeNull();

    const product = new Product({id: 1, title: "Product", price: 10, thumbnail: "thumbnail.png"});
    rerender(<ProductGrid products={[product]} />);

    expect(container.querySelector(".Product-card-placeholder")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("link", {name: "Product"}).getAttribute("href")).toBe("/products/1");
});
