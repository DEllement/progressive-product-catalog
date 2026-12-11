import {describe, expect, test} from "vitest";
import {api} from "./fetchClient.js";

describe.runIf(import.meta.env.MODE === "live-api")("live product API", () => {
    test("getProductsSummaries returns the projected fields", async () => {
        const page = await api.getProductsSummaries({limit: 1, skip: 0, signal: AbortSignal.timeout(8_000)});

        expect(page).toMatchObject({limit: 1, skip: 0, total: expect.any(Number)});
        expect(page.products).toHaveLength(1);
        expect(page.products[0]).toMatchObject({
            id: expect.any(Number),
            title: expect.any(String),
            price: expect.any(Number),
            thumbnail: expect.any(String),
        });
        expect(page.products[0]).not.toHaveProperty("description");
    }, 10_000);

    test("getProducts returns a page of full products", async () => {
        const page = await api.getProducts({limit: 1, skip: 0, signal: AbortSignal.timeout(8_000)});

        expect(page).toMatchObject({limit: 1, skip: 0, total: expect.any(Number)});
        expect(page.products).toHaveLength(1);
        expect(page.products[0]).toMatchObject({
            id: expect.any(Number),
            description: expect.any(String),
            images: expect.any(Array),
        });
    }, 10_000);

    test("getProductById returns the requested full product", async () => {
        const id = 1;
        const product = await api.getProductById(id, {signal: AbortSignal.timeout(8_000)});

        expect(product).toMatchObject({id, description: expect.any(String), images: expect.any(Array)});
    }, 10_000);
});
