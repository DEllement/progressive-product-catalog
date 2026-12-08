import React from "react";
import {useSearchParams} from "react-router";
import {MAX_ENRICHMENT_DELAY_MS, parseEnrichmentDelay} from "../../../config/catalogConfig.js";
import "./EnrichmentDelayForm.style.scss";

export default function EnrichmentDelayForm() {
    const [searchParams, setSearchParams] = useSearchParams();
    const delay = parseEnrichmentDelay(searchParams.get("delay"));
    const simulateEnrichmentError = searchParams.get("enrichmentError") === "1";

    function applyDelay(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const nextDelay = parseEnrichmentDelay(form.get("delay"));
        const params = new URLSearchParams(searchParams);
        params.set("delay", String(nextDelay));
        if (form.has("enrichmentError")) {
            params.set("enrichmentError", "1");
        } else {
            params.delete("enrichmentError");
        }
        if (params.toString() === searchParams.toString()) return;
        setSearchParams(params);
    }

    return (
        <form className="EnrichmentDelayForm" onSubmit={applyDelay}>
            <label>
                Enrichment delay (ms)
                <input
                    key={delay}
                    name="delay"
                    type="number"
                    min="0"
                    max={MAX_ENRICHMENT_DELAY_MS}
                    step="1"
                    defaultValue={delay}
                    required
                />
            </label>
            <label>
                <input
                    key={String(simulateEnrichmentError)}
                    type="checkbox"
                    name="enrichmentError"
                    defaultChecked={simulateEnrichmentError}
                />
                Simulate enrichment error
            </label>
            <button type="submit">Apply</button>
        </form>
    );
}
