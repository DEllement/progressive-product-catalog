import {afterEach, expect, test, vi} from "vitest";
import {api} from "./fetchClient.js";

afterEach(() => vi.unstubAllGlobals());

test("includes an optional delay only on the enrichment request", async () => {
    const fetch = vi.fn(async () => Response.json({products: []}));
    vi.stubGlobal("fetch", fetch);
    const signal = new AbortController().signal;

    await api.getSummaryPage({skip: 16, signal});
    await api.getEnrichmentPage({skip: 16, signal, delay: 1000});
    await api.getEnrichmentPage({skip: 16, signal});

    const [[summaryUrl], [delayedUrl, options], [enrichmentUrl]] = fetch.mock.calls;
    expect(summaryUrl.searchParams.has("delay")).toBe(false);
    expect(delayedUrl.searchParams.get("delay")).toBe("1000");
    expect(delayedUrl.searchParams.get("skip")).toBe("16");
    expect(options.signal).toBe(signal);
    expect(enrichmentUrl.searchParams.has("delay")).toBe(false);
});
