import React from "react";
import ProductCard, {ProductCardPlaceholder} from "../ProductCard/ProductCard.jsx";
import "./ProductGrid.style.scss";

const PLACEHOLDER_COUNT = 16;

export default function ProductGrid({products, isLoading, isEnriching, listingSearch}) {
    if (isLoading) {
        return (
            <ul className="Product-grid" aria-hidden="true">
                {Array.from({length: PLACEHOLDER_COUNT}, (_, index) => (
                    <li key={index}><ProductCardPlaceholder /></li>
                ))}
            </ul>
        );
    }

    return (
        <ul className="Product-grid">
            {products.map((product) => (
                <li key={product.id}>
                    <ProductCard product={product} isEnriching={isEnriching} listingSearch={listingSearch} />
                </li>
            ))}
        </ul>
    );
}
