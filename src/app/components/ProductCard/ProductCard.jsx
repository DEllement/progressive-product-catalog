import React from "react";
import {Link} from "react-router";
import "./ProductCard.style.scss";

export default function ProductCard({product, isEnriching = false}) {
    const {id, title, price, thumbnail, isEnriched, rating, stock} = product;
    const hasRating = isEnriched && Number.isFinite(rating);
    const hasStock = isEnriched && Number.isFinite(stock);

    return (
        <article className="Product-card">
            <Link to={`/products/${id}`}>
                <img src={thumbnail} alt="" />
                <h2>{title}</h2>
            </Link>
            <p>{price}</p>
            <div className="Product-card-details" data-enriching={isEnriching && !isEnriched}>
                <p>{hasRating && `Rating: ${rating} / 5`}</p>
                <p>{hasStock && (stock > 0 ? `${stock} in stock` : "Out of stock")}</p>
            </div>
        </article>
    );
}
