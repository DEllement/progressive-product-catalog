import React from "react";
import {Link} from "react-router";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import Pagination from "../../components/Pagination/Pagination.jsx";
import ProductGrid from "../../components/ProductGrid/ProductGrid.jsx";
import "./ProductListingPage.style.scss";

export default function ProductListingPage() {
    const vm = useProductListingPageViewModel();

    return (
        <main className="ProductListingPage">
            <Breadcrumb items={[{label: "Home", to: "/"}, {label: "Products"}]} />
            <h1>Products</h1>
            <div className="ProductListingPage-status">
                <p role="status">
                    {vm.listing.isLoading && "Loading products…"}
                    {vm.listing.isEnriching && "Loading product details…"}
                </p>
                <p role="alert">
                    {vm.listing.error && "Couldn’t load products."}
                    {vm.listing.enrichmentError && (
                        <>
                            Some product details couldn’t load. You can still browse the products.{" "}
                            <Link to={vm.retryTo} reloadDocument>Try again</Link>
                        </>
                    )}
                </p>
            </div>
            {!vm.listing.error && (
                <ProductGrid
                    products={vm.listing.products}
                    isLoading={vm.listing.isLoading}
                    isEnriching={vm.listing.isEnriching}
                    listingSearch={vm.listingSearch}
                />
            )}
            <Pagination {...vm.listing.pagination} />
        </main>
    );
}
