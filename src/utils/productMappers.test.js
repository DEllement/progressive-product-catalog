import {expect, test} from "vitest";
import {Product} from "../models/Product.ts";
import {toFullProduct, toProductEnrichment, toProductSummary} from "./productMappers.ts";

const dto = {
    id: 1,
    title: "Product",
    price: 10,
    thumbnail: "thumbnail.png",
    description: "Product description",
    rating: 4.5,
    stock: 0,
    category: "electronics",
    images: ["image.png"],
};

test("creates a Product from the summary fields", () => {
    const product = toProductSummary(dto);

    expect(product).toBeInstanceOf(Product);
    expect(product.isEnriched).toBe(false);
    expect({...product}).toEqual({id: 1, title: "Product", price: 10, thumbnail: "thumbnail.png"});
});

test("constructs an enriched Product directly from a full response", () => {
    const product = toFullProduct({...dto, rating: 0, sku: "API-only"});

    expect(product.isEnriched).toBe(true);
    expect(product).toMatchObject({...dto, rating: 0});
    expect(product.images).toBe(dto.images);
    expect(product).not.toHaveProperty("sku");
});

test("maps enrichment separately from the visible summary fields", () => {
    const enrichment = toProductEnrichment({id: 1, title: "API title", stock: 0, brand: undefined});

    expect(enrichment).toEqual({id: 1, stock: 0});
});

test.each([
    {description: "A description"},
    {stock: 0},
    {images: []},
])("recognizes partial enrichment from %o", (details) => {
    const product = toFullProduct({...toProductSummary(dto), ...details});

    expect(product.isEnriched).toBe(true);
    expect(product).toMatchObject(details);
    expect(product).not.toHaveProperty("rating");
});
