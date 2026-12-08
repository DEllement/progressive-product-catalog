import React, {useId} from "react";
import {Link} from "react-router";
import {formatProductPrice} from "../../../utils/formatProductPrice.js";
import "./ProductCard.style.scss";

export default function ProductCard({product, isEnriching = false, listingSearch}) {
    const titleId = useId();
    const {id, title, price, thumbnail, isEnriched, rating, stock} = product;
    const hasRating = isEnriched && Number.isFinite(rating);
    const hasStock = isEnriched && Number.isFinite(stock);

    return (
        <article className="Product-card">
            <Link className="Product-card-link" to={`/products/${id}`} state={{listingSearch}} aria-labelledby={titleId}>
                <img className="Product-card-image" src={thumbnail} alt="" />
                <div className="Product-card-body">
                    <h2 className="Product-card-title" id={titleId}>{title}</h2>
                    <div className="Product-card-price-row">
                        <p className="Product-card-price">{formatProductPrice(price)}</p>
                        <span className="Product-card-arrow" aria-hidden="true">→</span>
                    </div>
                    <div className="Product-card-details" data-enriching={isEnriching && !isEnriched}>
                        <p>
                            {hasRating && (
                                <>
                                    <span className="Product-card-star" aria-hidden="true">★</span>
                                    <span>{`Rating: ${rating} / 5`}</span>
                                </>
                            )}
                        </p>
                        <p>
                            {hasStock && (
                                <span className="Product-card-stock" data-available={stock > 0}>
                                    {stock > 0 ? `${stock} in stock` : "Out of stock"}
                                </span>
                            )}
                        </p>
                    </div>
                </div>
            </Link>
        </article>
    );
}

export function ProductCardPlaceholder() {
    return (
        <div className="Product-card Product-card-placeholder">
            <div className="Product-card-image" />
            <div className="Product-card-body">
                <div className="Product-card-title"><span className="Product-card-placeholder-line" /></div>
                <div className="Product-card-price-row"><span className="Product-card-placeholder-line" /></div>
                <div className="Product-card-details" />
            </div>
        </div>
    );
}
