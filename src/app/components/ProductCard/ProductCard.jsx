import React from "react";
import {Link} from "react-router";
import "./ProductCard.style.scss";

export default function ProductCard({product}) {
    const {id, title, price, thumbnail} = product;

    return (
        <article className="Product-card">
            <Link to={`/products/${id}`}>
                <img src={thumbnail} alt="" />
                <h2>{title}</h2>
            </Link>
            <p>{price}</p>
        </article>
    );
}
