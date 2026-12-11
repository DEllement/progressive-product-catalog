import React from "react";
import {useProductDetailPageViewModel} from "./ProductDetailPage.viewModel.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import ProductDetailsPlaceholder from "./components/ProductDetailsPlaceholder/ProductDetailsPlaceholder.jsx";
import ProductDetails from "./components/ProductDetails/ProductDetails.jsx";
import "./ProductDetailPage.style.scss";

export default function ProductDetailPage() {
    const vm = useProductDetailPageViewModel();

    return (
        <main className="ProductDetailPage">
            <Breadcrumb items={vm.breadcrumbs} />
            {vm.detail.isLoading && !vm.detail.product && <ProductDetailsPlaceholder />}
            {vm.detail.isLoading && vm.detail.product && (
                <p className="ProductDetailPage-loading-status" role="status">Loading product details…</p>
            )}
            {vm.detail.error && <p role="alert">Couldn’t load this product.</p>}
            {vm.detail.product && <ProductDetails key={vm.id} product={vm.detail.product} />}
        </main>
    );
}
