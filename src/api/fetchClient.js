import {DUMMYJSON_API_URL, PRODUCTS_PER_PAGE} from "../config/catalogConfig.js";
import {ApiError} from "./ApiError.js";

async function get(path, {signal} = {}) {
    // ADR5 (docs/ADR.md). Forward the caller's signal to native fetch.
    const response = await fetch(new URL(path, DUMMYJSON_API_URL), {signal});
    if (!response.ok) throw new ApiError(response);
    if (response.status === 204) return;
    return response.json();
}

export const api = {
    getSummaryPage: ({limit = PRODUCTS_PER_PAGE, skip = 0, signal} = {}) =>
        get(`/products?${new URLSearchParams({limit, skip, select: "title,price,thumbnail"})}`, {signal}),
    getEnrichmentPage: ({limit = PRODUCTS_PER_PAGE, skip = 0, signal, delay = 0} = {}) => {
        const params = new URLSearchParams({limit, skip});
        if (delay > 0) params.set("delay", String(delay));
        return get(`/products?${params}`, {signal});
    },
    getProductById: (id, {signal} = {}) =>
        get(`/products/${encodeURIComponent(id)}`, {signal}),
};
