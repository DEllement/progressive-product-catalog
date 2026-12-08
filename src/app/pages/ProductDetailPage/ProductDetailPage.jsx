import React from "react";
import {useLocation, useParams} from "react-router";
import {useProductDetail} from "../../../hooks/useProductDetail.js";
import {formatProductPrice} from "../../../utils/formatProductPrice.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import "./ProductDetailPage.style.scss";

function ProductDetails({id}) {
    const {product, isLoading, error} = useProductDetail(id);

    if (isLoading) {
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
    if (error) return <p role="alert">Couldn’t load this product.</p>;

    const {title, price, description, thumbnail, images, brand, category, rating, stock} = product;

    return (
        <article className="ProductDetailPage-product">
            <img className="ProductDetailPage-image" src={images?.[0] ?? thumbnail} alt={title} />
            <div className="ProductDetailPage-copy">
                <h1>{title}</h1>
                <p className="ProductDetailPage-price">{formatProductPrice(price)}</p>
                {description && <p className="ProductDetailPage-description">{description}</p>}
                {(brand || category || rating != null || stock != null) && (
                    <dl className="ProductDetailPage-facts">
                        {brand && <><dt>Brand</dt><dd>{brand}</dd></>}
                        {category && <><dt>Category</dt><dd className="ProductDetailPage-category">{category}</dd></>}
                        {rating != null && <><dt>Rating</dt><dd>{rating} / 5</dd></>}
                        {stock != null && (
                            <>
                                <dt>Stock</dt>
                                <dd>
                                    <span className="ProductDetailPage-stock" data-available={stock > 0}>
                                        {stock > 0 ? `${stock} in stock` : "Out of stock"}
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
