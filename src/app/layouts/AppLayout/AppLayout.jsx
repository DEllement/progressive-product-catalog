import React from "react";
import {Link, NavLink, Outlet, useMatch, useSearchParams} from "react-router";
import {MAX_ENRICHMENT_DELAY_MS, parseEnrichmentDelay} from "../../../utils/enrichmentDelay.js";
import "./AppLayout.style.scss";

const catalogLogo = `${import.meta.env.BASE_URL}catalog-logo.svg`;
const creditYear = new Date().getFullYear();

function EnrichmentDelayForm() {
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
        <form className="AppLayout-delay" onSubmit={applyDelay}>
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

export default function AppLayout() {
    const isListing = useMatch("/products");

    return (
        <div className="AppLayout">
            <header className="AppLayout-header">
                <div className="AppLayout-inner">
                    <div className="AppLayout-brand">
                        <Link className="AppLayout-logo" to="/">
                            <img
                                src={catalogLogo}
                                alt="Progressive Product Catalog"
                                width="195"
                                height="53"
                            />
                        </Link>
                        <nav className="AppLayout-menu" aria-label="Main navigation">
                            <NavLink to="/products" end>Products</NavLink>
                        </nav>
                    </div>
                    {isListing && <EnrichmentDelayForm />}
                </div>
            </header>
            <div>
                <Outlet />
            </div>
            <footer className="AppLayout-footer">
                <div className="AppLayout-inner">
                    <Link className="AppLayout-logo" to="/">
                        <img src={catalogLogo} alt="Progressive Product Catalog" width="148" height="40" />
                    </Link>
                    <div className="AppLayout-footer-credits">
                        <span>Created by {creditYear} @Dany Ellement</span>
                        <span>Product data by <a href="https://dummyjson.com/">DummyJSON</a></span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
