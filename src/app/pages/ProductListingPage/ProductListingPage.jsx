import React from "react";
import {Link} from "react-router";
import {useProductListingPageViewModel} from "./ProductListingPage.viewModel.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import Pagination from "../../components/Pagination/Pagination.jsx";
import ProductGrid from "./components/ProductGrid/ProductGrid.jsx";
import "./ProductListingPage.style.scss";

export default function ProductListingPage() {
    const vm = useProductListingPageViewModel();

    return (
        <main className="ProductListingPage">
            <Breadcrumb items={vm.breadcrumbs} />
            <h1>Products</h1>
            <div className="ProductListingPage-status">
                <p role="status">
                    {vm.isLoading && "Loading products…"}
                    {vm.isEnriching && "Loading product details…"}
                </p>
                <p role="alert">
                    {vm.error && "Couldn’t load products."}
                    {vm.enrichmentError && (
                        <>
                            Some product details couldn’t load. You can still browse the products.{" "}
                            <Link to={vm.retryTo} reloadDocument>Try again</Link>
                        </>
                    )}
                </p>
            </div>
            {!vm.error && (
                <ProductGrid
                    products={vm.products}
                    isLoading={vm.isLoading}
                    isEnriching={vm.isEnriching}
                    search={vm.search}
                />
            )}
            <Pagination {...vm.pagination} />
        </main>
    );
}
