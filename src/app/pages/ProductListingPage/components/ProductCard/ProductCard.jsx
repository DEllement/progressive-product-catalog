import React, {useId} from "react";
import {Link} from "react-router";
import "./ProductCard.style.scss";

export default function ProductCard({product, isEnriching = false, listingSearch}) {
    const titleId = useId();

    return (
        <article className="Product-card">
            <Link className="Product-card-link"
                  to={`/products/${product.id}`}
                  state={{listingSearch}}
                  aria-labelledby={titleId}>
                <img className="Product-card-image" src={product.thumbnail} alt="" />
                <div className="Product-card-body">
                    <h2 className="Product-card-title" id={titleId}>{product.title}</h2>
                    <div className="Product-card-price-row">
                        <p className="Product-card-price">{product.formattedPrice}</p>
                        <span className="Product-card-arrow" aria-hidden="true">→</span>
                    </div>
                    <div className="Product-card-details" data-enriching={isEnriching && !product.isEnriched}>
                        <p>
                            {product.hasRating && (
                                <>
                                    <span className="Product-card-star" aria-hidden="true">★</span>
                                    <span>{`Rating: ${product.rating} / 5`}</span>
                                </>
                            )}
                        </p>
                        <p>
                            {product.hasStock && (
                                <span className="Product-card-stock" data-available={product.stock > 0}>
                                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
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
