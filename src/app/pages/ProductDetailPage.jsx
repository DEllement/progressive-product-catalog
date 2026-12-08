import React from "react";
import {useParams} from "react-router";
import {useProductDetail} from "../../hooks/useProductDetail.js";

function ProductDetails({id}) {
    const {product, isLoading, error} = useProductDetail(id);

    if (isLoading) return <p role="status">Loading product…</p>;
    if (error) return <p role="alert">Couldn’t load this product.</p>;

    const {title, price, description, thumbnail, images, brand, category, rating, stock} = product;

    return (
        <>
            <h1>{title}</h1>
            <img src={images?.[0] ?? thumbnail} alt={title} />
            <p>{description}</p>
            <dl>
                <dt>Price</dt>
                <dd>{price}</dd>
                {brand && <><dt>Brand</dt><dd>{brand}</dd></>}
                {category && <><dt>Category</dt><dd>{category}</dd></>}
                {rating != null && <><dt>Rating</dt><dd>{rating} / 5</dd></>}
                {stock != null && <><dt>Stock</dt><dd>{stock}</dd></>}
            </dl>
        </>
    );
}

export default function ProductDetailPage() {
    const {id} = useParams();

    return (
        <main>
            <ProductDetails key={id} id={id} />
        </main>
    );
}
