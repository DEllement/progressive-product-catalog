import {expect, test} from "vitest";
import {Product} from "./Product.ts";

const summary = {id: 1, title: "Original", price: 10, thumbnail: "thumbnail.png"};

test("keeps a product without mapped details unenriched", () => {
    const product = new Product(summary);

    expect(product.enrich({id: 1})).toBe(product);
    expect(product.isEnriched).toBe(false);
    expect(product).not.toHaveProperty("brand");
});

test("updates enrichment while preserving the summary and details that were omitted", () => {
    const original = new Product(summary).enrich({id: 1, brand: "Example", rating: 4, stock: 10});

    const enriched = original.enrich({
        id: 1,
        rating: 5,
        stock: 0,
    });

    expect(enriched).toMatchObject({...summary, brand: "Example", rating: 5, stock: 0});
    expect(enriched).not.toBe(original);
    expect(original).toMatchObject({rating: 4, stock: 10});
});

test("rejects enrichment for a different product ID", () => {
    const product = new Product(summary);

    expect(() => product.enrich({id: 2, rating: 5})).toThrow("Invalid product id");
    expect(product.isEnriched).toBe(false);
});
