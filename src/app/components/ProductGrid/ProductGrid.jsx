import React from "react";
import ProductCard from "../ProductCard/ProductCard.jsx";
import "./ProductGrid.style.scss";

export default function ProductGrid({products}) {
    return (
        <ul className="Product-grid">
            {products.map((product) => (
                <li key={product.id}>
                    <ProductCard product={product} />
                </li>
            ))}
        </ul>
    );
}
