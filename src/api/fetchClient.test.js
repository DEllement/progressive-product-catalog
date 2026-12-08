import {afterEach, expect, test, vi} from "vitest";
import {ApiError} from "./ApiError.js";
import {api} from "./fetchClient.js";

afterEach(() => vi.unstubAllGlobals());

test("includes an optional delay only on the enrichment request", async () => {
    const fetch = vi.fn(async () => Response.json({products: []}));
    vi.stubGlobal("fetch", fetch);
    const signal = new AbortController().signal;

    await api.getSummaryPage({skip: 16, signal});
    await api.getEnrichmentPage({skip: 16, signal, delay: 1000});
    await api.getEnrichmentPage({skip: 16, signal});

    const [[summaryUrl, summaryOptions], [delayedUrl, options], [enrichmentUrl]] = fetch.mock.calls;
    expect(summaryUrl.searchParams.has("delay")).toBe(false);
    expect(summaryOptions.signal).toBe(signal);
    expect(delayedUrl.searchParams.get("delay")).toBe("1000");
    expect(delayedUrl.searchParams.get("skip")).toBe("16");
    expect(options.signal).toBe(signal);
    expect(enrichmentUrl.searchParams.has("delay")).toBe(false);
});

test.each([
    [404, "Not Found"],
    [503, "Service Unavailable"],
])("throws ApiError for HTTP %i", async (status, statusText) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, {status, statusText})));

    const request = api.getProductById(42);

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({
        status,
        message: `Request failed with HTTP ${status} ${statusText}`,
    });
});

test.each([
    ["summary", api.getSummaryPage],
    ["enrichment", api.getEnrichmentPage],
])("propagates cancellation of an in-flight %s request", async (_phase, request) => {
    const controller = new AbortController();
    vi.stubGlobal("fetch", vi.fn((_url, {signal}) => new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {once: true});
    })));

    const response = request({signal: controller.signal});
    const rejection = expect(response).rejects.toMatchObject({name: "AbortError"});
    controller.abort();

    await rejection;
});
