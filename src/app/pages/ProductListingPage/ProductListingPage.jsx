import React from "react";
import {Link} from "react-router";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import Pagination from "../../components/Pagination/Pagination.jsx";
import ProductGrid from "../../components/ProductGrid/ProductGrid.jsx";
import "./ProductListingPage.style.scss";

export default function ProductListingPage() {
    const {listing, listingSearch, retryTo} = useProductListingPageViewModel();

    return (
        <main className="ProductListingPage">
            <Breadcrumb items={[{label: "Home", to: "/"}, {label: "Products"}]} />
            <h1>Products</h1>
            <div className="ProductListingPage-status">
                <p role="status">
                    {listing.isLoading && "Loading products…"}
                    {listing.isEnriching && "Loading product details…"}
                </p>
                <p role="alert">
                    {listing.error && "Couldn’t load products."}
                    {listing.enrichmentError && (
                        <>
                            Some product details couldn’t load. You can still browse the products.{" "}
                            <Link to={retryTo} reloadDocument>Try again</Link>
                        </>
                    )}
                </p>
            </div>
            {!listing.error && (
                <ProductGrid
                    products={listing.products}
                    isLoading={listing.isLoading}
                    isEnriching={listing.isEnriching}
                    listingSearch={listingSearch}
                />
            )}
            <Pagination {...listing.pagination} />
        </main>
    );
}
