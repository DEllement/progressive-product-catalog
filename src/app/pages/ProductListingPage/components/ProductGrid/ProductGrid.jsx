import React from "react";
import {PRODUCTS_PER_PAGE} from "../../../../../config/catalogConfig.js";
import ProductCard, {ProductCardPlaceholder} from "../ProductCard/ProductCard.jsx";
import "./ProductGrid.style.scss";

function ProductGridPlaceholders() {
    return Array.from({length: PRODUCTS_PER_PAGE}, (_, index) => (
        <li key={index}><ProductCardPlaceholder /></li>
    ));
}

function ProductGridItems({products, isEnriching, search}) {
    return products.map((product) => (
        <li key={product.id}>
            <ProductCard
                product={product}
                isEnriching={isEnriching}
                search={search}
            />
        </li>
    ));
}

export default function ProductGrid({products, isLoading, isEnriching, search}) {
    return (
        <ul className="Product-grid" aria-hidden={isLoading || undefined}>
            {isLoading ? <ProductGridPlaceholders /> : (
                         <ProductGridItems
                            products={products}
                            isEnriching={isEnriching}
                            search={search}
                        />
                    )}
        </ul>
    );
}
