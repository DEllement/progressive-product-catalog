import React from "react";
import {Link} from "react-router";
import "./ProductCard.style.scss";

/** @param {{product: import("../../../models/Product.js").Product}} props */
export default function ProductCard({product}) {
    const {id, title, price, thumbnail, rating} = product;

    return (
        <article className="Product-card">
            <Link to={`/products/${id}`}>
                <img src={thumbnail} alt="" />
                <h2>{title}</h2>
            </Link>
            <p>{price}</p>
            <p className="Product-card-rating">{Number.isFinite(rating) ? `Rating: ${rating} / 5` : ""}</p>
        </article>
    );
}
