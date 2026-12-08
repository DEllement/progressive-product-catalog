import React, {useCallback} from "react";
import {useSearchParams} from "react-router";
import {useProductListing} from "../../../hooks/useProductListing.js";
import Pagination from "../../components/Pagination/Pagination.jsx";
import ProductGrid from "../../components/ProductGrid/ProductGrid.jsx";
import "./ProductListingPage.style.scss";

export default function ProductListingPage() {
    // ADR1 (docs/ADR.md). The URL owns the page number so browser Back restores it.
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

    const onPageChange = useCallback((nextPage, reason) => {
        setSearchParams((current) => {
            const params = new URLSearchParams(current);
            params.set("page", String(nextPage));
            return params;
        }, {replace: reason === "correction"});
    }, [setSearchParams]);

    const {pagination, products, isLoading, error, isEnriching, enrichmentError} =
        useProductListing(page, onPageChange);

    return (
        <main className="ProductListingPage">
            <h1>Products</h1>
            {isLoading && <p role="status">Loading products…</p>}
            {error && <p role="alert">Couldn’t load products.</p>}
            {!isLoading && !error && <ProductGrid products={products} isEnriching={isEnriching} />}
            <Pagination {...pagination} />
            <p className="ProductListingPage-enrichment-status" role="status">
                {isEnriching && "Loading product details…"}
            </p>
            {enrichmentError && <p role="alert">Couldn’t load additional product details.</p>}
        </main>
    );
}
