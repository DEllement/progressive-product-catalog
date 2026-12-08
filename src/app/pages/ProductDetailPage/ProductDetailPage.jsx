import React from "react";
import {useParams} from "react-router";
import {useProductDetail} from "../../../hooks/useProductDetail.js";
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
                        <div className="ProductDetailPage-placeholder" />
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
                <p>{description}</p>
                <dl>
                    <dt>Price</dt>
                    <dd>{price}</dd>
                    {brand && <><dt>Brand</dt><dd>{brand}</dd></>}
                    {category && <><dt>Category</dt><dd>{category}</dd></>}
                    {rating != null && <><dt>Rating</dt><dd>{rating} / 5</dd></>}
                    {stock != null && <><dt>Stock</dt><dd>{stock}</dd></>}
                </dl>
            </div>
        </article>
    );
}

export default function ProductDetailPage() {
    const {id} = useParams();

    return (
        <main className="ProductDetailPage">
            <ProductDetails key={id} id={id} />
        </main>
    );
}
