// @vitest-environment jsdom

import {createElement} from "react";
import {act, cleanup, renderHook as renderTestingHook, waitFor} from "@testing-library/react";
import {afterEach, beforeEach, expect, test, vi} from "vitest";
import {ApiProvider} from "../api/ApiProvider.jsx";
import {Product} from "../models/Product.ts";
import {useProductDetail} from "./useProductDetail.js";

const dto = {
    id: 42,
    title: "Running shoes",
    price: 70,
    thumbnail: "thumbnail.png",
    description: "A lightweight pair of shoes.",
    images: ["shoes.png"],
    rating: 4.5,
    stock: 0,
};

let api;

beforeEach(() => {

    api = {getProductById: vi.fn()};
});

function renderHook(callback, options) {
    return renderTestingHook(callback, {
        ...options,
        wrapper: ({children}) => createElement(ApiProvider, {api}, children),
    });
}

afterEach(() => {
    cleanup();
});

test("loads one full response and returns an enriched Product", async () => {
    const request = Promise.withResolvers();
    const getProduct = api.getProductById.mockReturnValue(request.promise);
    const {result} = renderHook(() => useProductDetail("42"));

    expect(result.current).toEqual({isLoading: true, product: undefined, error: undefined});
    expect(getProduct).toHaveBeenCalledExactlyOnceWith("42", {signal: expect.any(AbortSignal)});

    await act(async () => request.resolve(dto));

    expect(result.current).toMatchObject({isLoading: false, product: dto, error: undefined});
    expect(result.current.product).toBeInstanceOf(Product);
    expect(result.current.product.isEnriched).toBe(true);
});

test("exposes the request error and exits the loading state", async () => {
    const error = new Error("Unavailable");
    api.getProductById.mockRejectedValue(error);
    const {result} = renderHook(() => useProductDetail("42"));

    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current).toEqual({isLoading: false, product: undefined, error});
});

test("aborts on ID change and ignores a late response from the old request", async () => {
    const abandoned = Promise.withResolvers();
    const nextProduct = {...dto, id: 43, title: "Walking shoes"};
    const getProduct = api.getProductById
        .mockReturnValueOnce(abandoned.promise)
        .mockResolvedValueOnce(nextProduct);
    const {result, rerender} = renderHook(({id}) => useProductDetail(id), {
        initialProps: {id: "42"},
    });

    rerender({id: "43"});
    expect(getProduct.mock.calls[0][1].signal.aborted).toBe(true);
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.product).toMatchObject(nextProduct));

    await act(async () => abandoned.resolve(dto));

    expect(result.current.product).toMatchObject(nextProduct);
    expect(result.current.error).toBeUndefined();
});

test("aborts the pending request when the hook unmounts", () => {
    const request = Promise.withResolvers();
    const getProduct = api.getProductById.mockReturnValue(request.promise);
    const {unmount} = renderHook(() => useProductDetail("42"));
    const {signal} = getProduct.mock.calls[0][1];

    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
});
