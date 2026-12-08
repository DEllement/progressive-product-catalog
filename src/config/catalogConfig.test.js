import {afterEach, expect, test, vi} from "vitest";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

test("reads public catalog settings from the environment", async () => {
    vi.stubEnv("VITE_DUMMYJSON_API_URL", "https://example.com");
    vi.stubEnv("VITE_PRODUCT_PAGE_SIZE", "8");
    vi.stubEnv("VITE_DEFAULT_ENRICHMENT_DELAY_MS", "250");
    vi.stubEnv("VITE_MAX_ENRICHMENT_DELAY_MS", "750");

    const config = await import("./catalogConfig.js");

    expect(config.DUMMYJSON_API_URL).toBe("https://example.com");
    expect(config.PRODUCTS_PER_PAGE).toBe(8);
    expect(config.MAX_ENRICHMENT_DELAY_MS).toBe(750);
    expect(config.parseEnrichmentDelay(null)).toBe(250);
    expect(config.parseEnrichmentDelay("0")).toBe(0);
    expect(config.parseEnrichmentDelay("751")).toBe(250);
});

test("preserves the assignment defaults when settings are invalid", async () => {
    vi.stubEnv("VITE_DUMMYJSON_API_URL", "");
    vi.stubEnv("VITE_PRODUCT_PAGE_SIZE", "0");
    vi.stubEnv("VITE_DEFAULT_ENRICHMENT_DELAY_MS", "invalid");
    vi.stubEnv("VITE_MAX_ENRICHMENT_DELAY_MS", "6000");

    const config = await import("./catalogConfig.js");

    expect(config.DUMMYJSON_API_URL).toBe("https://dummyjson.com");
    expect(config.PRODUCTS_PER_PAGE).toBe(16);
    expect(config.DEFAULT_ENRICHMENT_DELAY_MS).toBe(1000);
    expect(config.MAX_ENRICHMENT_DELAY_MS).toBe(5000);
});
