export const DEFAULT_ENRICHMENT_DELAY_MS = 1000;
export const MAX_ENRICHMENT_DELAY_MS = 5000;

export function parseEnrichmentDelay(value) {
    const delay = value?.trim() ? Number(value) : NaN;
    return Number.isInteger(delay) && delay >= 0 && delay <= MAX_ENRICHMENT_DELAY_MS
        ? delay
        : DEFAULT_ENRICHMENT_DELAY_MS;
}
