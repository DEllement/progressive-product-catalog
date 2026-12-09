import React from "react";
import ProductImageGallery from "../ProductImageGallery/ProductImageGallery.jsx";

export default function ProductDetails({product}) {
    return (
        <article className="ProductDetailPage-product">
            <ProductImageGallery product={product} />
            <div className="ProductDetailPage-copy">
                <h1>{product.title}</h1>
                <p className="ProductDetailPage-price">{product.formattedPrice}</p>
                {product.description && <p className="ProductDetailPage-description">{product.description}</p>}
                {product.hasFacts && (
                    <dl className="ProductDetailPage-facts">
                        {product.brand && <><dt>Brand</dt><dd>{product.brand}</dd></>}
                        {product.category && <><dt>Category</dt><dd className="ProductDetailPage-category">{product.category}</dd></>}
                        {product.rating != null && <><dt>Rating</dt><dd>{product.rating} / 5</dd></>}
                        {product.stock != null && (
                            <>
                                <dt>Stock</dt>
                                <dd>
                                    <span className="ProductDetailPage-stock"
                                          data-available={product.stock > 0}>
                                        {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                                    </span>
                                </dd>
                            </>
                        )}
                    </dl>
                )}
            </div>
        </article>
    );
}
