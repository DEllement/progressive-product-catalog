import React from "react";
import {useLocation, useParams} from "react-router";
import {useProductDetail} from "../../../hooks/useProductDetail.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import "./ProductDetailPage.style.scss";

function ProductDetailsPlaceholder() {
    return (
        <>
            <p className="ProductDetailPage-loading-status" role="status">Loading product…</p>
            <div className="ProductDetailPage-product" aria-hidden="true">
                <div className="ProductDetailPage-image ProductDetailPage-placeholder" />
                <div className="ProductDetailPage-placeholder-copy">
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-title" />
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-price" />
                    <div className="ProductDetailPage-placeholder" />
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-short" />
                </div>
            </div>
        </>
    );
}

function ProductDetails({id}) {
    const {product, isLoading, error} = useProductDetail(id);

    if (isLoading) return <ProductDetailsPlaceholder />;
    if (error) return <p role="alert">Couldn’t load this product.</p>;

    return (
        <article className="ProductDetailPage-product">
            <img className="ProductDetailPage-image"
                 src={product.images?.[0] ?? product.thumbnail}
                 alt={product.title} />
            <div className="ProductDetailPage-copy">
                <h1>{product.title}</h1>
                <p className="ProductDetailPage-price">{product.formattedPrice}</p>
                {product.description && <p className="ProductDetailPage-description">{product.description}</p>}
                {product.hasFacts && (
                    <dl className="ProductDetailPage-facts">
                        {product.brand && <><dt>Brand</dt><dd>{product.brand}</dd></>}
                        {product.category && <><dt>Category</dt><dd className="ProductDetailPage-category">{product.category}</dd></>}
                        {product.rating != null && <><dt>Rating</dt><dd>{product.rating} / 5</dd></>}
                        {product.stock != null && (
                            <>
                                <dt>Stock</dt>
                                <dd>
                                    <span className="ProductDetailPage-stock"
                                          data-available={product.stock > 0}>
                                        {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                                    </span>
                                </dd>
                            </>
                        )}
                    </dl>
                )}
            </div>
        </article>
    );
}

export default function ProductDetailPage() {
    const {id} = useParams();
    const {state} = useLocation();

    return (
        <main className="ProductDetailPage">
            <Breadcrumb items={[
                {label: "Home", to: "/"},
                {label: "Products", to: {pathname: "/products", search: state?.listingSearch}},
                {label: "Product details"},
            ]} />
            <ProductDetails key={id} id={id} />
        </main>
    );
}
