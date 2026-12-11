import {beforeEach, expect, test} from "vitest";
import {Product} from "../models/Product.ts";
import {getProductsByPage, selectProductsListMeta} from "./product.selectors.js";
import {useProductStore as store} from "./product.store.js";

beforeEach(() => store.setState(store.getInitialState(), true));

test("keeps product arrays by page and stores only the latest pagination metadata", () => {
    const first = [{id: 1}];
    const second = [{id: 17}];
    const latestMeta = {total: 33, limit: 16};
    store.getState().setPageProducts(1, first, {total: 32, limit: 16});
    store.getState().setPageProducts(2, second, latestMeta);

    expect(getProductsByPage(1)(store.getState())).toBe(first);
    expect(getProductsByPage(2)(store.getState())).toBe(second);
    expect(selectProductsListMeta(store.getState())).toBe(latestMeta);
});

test("enriches one page without changing other pages or pagination metadata", () => {
    const second = [{id: 17}];
    const first = new Product({id: 1, title: "First", price: 10, thumbnail: "first.webp"});
    const unmatched = new Product({id: 2, title: "Second", price: 20, thumbnail: "second.webp"});
    const latestMeta = {total: 33, limit: 16};
    store.getState().setPageProducts(1, [first, unmatched], {total: 32, limit: 16});
    store.getState().setPageProducts(2, second, latestMeta);
    store.getState().enrichProducts([{id: 17, rating: 3}, {id: 1, rating: 5}], {page: 1});

    const enriched = getProductsByPage(1)(store.getState());
    expect(enriched.map((product) => product.id)).toEqual([1, 2]);
    expect(enriched[0]).toMatchObject({title: "First", price: 10, thumbnail: "first.webp", rating: 5});
    expect(enriched[1]).toBe(unmatched);
    expect(getProductsByPage(2)(store.getState())).toBe(second);
    expect(selectProductsListMeta(store.getState())).toBe(latestMeta);
});
