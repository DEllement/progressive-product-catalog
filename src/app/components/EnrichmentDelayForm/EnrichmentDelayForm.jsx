import React from "react";
import {useSearchParams} from "react-router";
import {MAX_ENRICHMENT_DELAY_MS, parseEnrichmentDelay} from "../../../config/catalogConfig.js";
import "./EnrichmentDelayForm.style.scss";

export default function EnrichmentDelayForm() {
    const [searchParams, setSearchParams] = useSearchParams();
    const delay = parseEnrichmentDelay(searchParams.get("delay"));

    function applyDelay(event) {
        event.preventDefault();
        const nextDelay = parseEnrichmentDelay(new FormData(event.currentTarget).get("delay"));
        if (searchParams.get("delay") === String(nextDelay)) return;

        const params = new URLSearchParams(searchParams);
        params.set("delay", String(nextDelay));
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
            <button type="submit">Apply</button>
        </form>
    );
}
