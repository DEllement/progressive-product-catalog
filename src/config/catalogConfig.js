const env = import.meta.env ?? {};
const DUMMYJSON_MAX_DELAY_MS = 5000;

function readInteger(value, min, max = Number.MAX_SAFE_INTEGER) {
    const number = value?.trim() ? Number(value) : NaN;
    return Number.isSafeInteger(number) && number >= min && number <= max ? number : undefined;
}

export const DUMMYJSON_API_URL = env.VITE_DUMMYJSON_API_URL?.trim() || "https://dummyjson.com";
export const PRODUCTS_PER_PAGE = readInteger(env.VITE_PRODUCT_PAGE_SIZE, 1) ?? 16;
export const MAX_ENRICHMENT_DELAY_MS =
    readInteger(env.VITE_MAX_ENRICHMENT_DELAY_MS, 0, DUMMYJSON_MAX_DELAY_MS) ?? DUMMYJSON_MAX_DELAY_MS;
export const DEFAULT_ENRICHMENT_DELAY_MS =
    readInteger(env.VITE_DEFAULT_ENRICHMENT_DELAY_MS, 0, MAX_ENRICHMENT_DELAY_MS) ??
    Math.min(1000, MAX_ENRICHMENT_DELAY_MS);

export function parseEnrichmentDelay(value) {
    return readInteger(value, 0, MAX_ENRICHMENT_DELAY_MS) ?? DEFAULT_ENRICHMENT_DELAY_MS;
}
