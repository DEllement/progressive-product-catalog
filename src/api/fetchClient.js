import {ApiError} from "./ApiError.js";

const DUMMYJSON_API_URL = "https://dummyjson.com";
const LIMIT_PER_PAGE = 16;

async function get(path, {signal} = {}) {
    // ADR5 (docs/ADR.md). Forward the caller's signal to native fetch.
    const response = await fetch(new URL(path, DUMMYJSON_API_URL), {signal});
    if (!response.ok) throw new ApiError(response);
    if (response.status === 204) return;
    return response.json();
}

export const api = {
    getSummaryPage: ({limit = LIMIT_PER_PAGE, skip = 0, signal} = {}) =>
        get(`/products?${new URLSearchParams({limit, skip, select: "title,price,thumbnail"})}`, {signal}),
    getEnrichmentPage: ({limit = LIMIT_PER_PAGE, skip = 0, signal} = {}) =>
        get(`/products?${new URLSearchParams({limit, skip})}`, {signal}),
    getProductById: (id, {signal} = {}) =>
        get(`/products/${encodeURIComponent(id)}`, {signal}),
};
