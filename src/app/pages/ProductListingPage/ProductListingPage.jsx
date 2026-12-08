import React, {useCallback} from "react";
import {useLocation, useSearchParams} from "react-router";
import {useProductListing} from "../../../hooks/useProductListing.js";
import {parseEnrichmentDelay} from "../../../utils/enrichmentDelay.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import Pagination from "../../components/Pagination/Pagination.jsx";
import ProductGrid from "../../components/ProductGrid/ProductGrid.jsx";
import "./ProductListingPage.style.scss";

export default function ProductListingPage() {
    // ADR1 (docs/ADR.md). The URL owns the page number so browser Back restores it.
    const [searchParams, setSearchParams] = useSearchParams();
    const {search} = useLocation();
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const enrichmentDelay = parseEnrichmentDelay(searchParams.get("delay"));

    const onPageChange = useCallback((nextPage, reason) => {
        setSearchParams((current) => {
            const params = new URLSearchParams(current);
            params.set("page", String(nextPage));
            return params;
        }, {replace: reason === "correction"});
    }, [setSearchParams]);

    const {pagination, products, isLoading, error, isEnriching, enrichmentError} =
        useProductListing(page, onPageChange, enrichmentDelay);

    return (
        <main className="ProductListingPage">
            <Breadcrumb items={[{label: "Home", to: "/"}, {label: "Products"}]} />
            <h1>Products</h1>
            <p className="ProductListingPage-loading-status" role="status">
                {isLoading && "Loading products…"}
            </p>
            {error && <p role="alert">Couldn’t load products.</p>}
            {!error && (
                <ProductGrid
                    products={products}
                    isLoading={isLoading}
                    isEnriching={isEnriching}
                    listingSearch={search}
                />
            )}
            <Pagination {...pagination} />
            <p className="ProductListingPage-loading-status" role="status">
                {isEnriching && "Loading product details…"}
            </p>
            {enrichmentError && <p role="alert">Couldn’t load additional product details.</p>}
        </main>
    );
}
