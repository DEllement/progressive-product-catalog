import React, {useCallback} from "react";
import {useLocation, useSearchParams} from "react-router";
import {useProgressiveProducts} from "../../../hooks/useProgressiveProducts.js";
import {parseEnrichmentDelay} from "../../../config/catalogConfig.js";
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

    const listing = useProgressiveProducts(page, onPageChange, enrichmentDelay);

    return (
        <main className="ProductListingPage">
            <Breadcrumb items={[{label: "Home", to: "/"}, {label: "Products"}]} />
            <h1>Products</h1>
            <p className="ProductListingPage-loading-status" role="status">
                {listing.isLoading && "Loading products…"}
            </p>
            {listing.error && <p role="alert">Couldn’t load products.</p>}
            {!listing.error && (
                <ProductGrid
                    products={listing.products}
                    isLoading={listing.isLoading}
                    isEnriching={listing.isEnriching}
                    listingSearch={search}
                />
            )}
            <Pagination {...listing.pagination} />
            <p className="ProductListingPage-loading-status" role="status">
                {listing.isEnriching && "Loading product details…"}
            </p>
            {listing.enrichmentError && <p role="alert">Couldn’t load additional product details.</p>}
        </main>
    );
}
