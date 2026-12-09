import React from "react";

export default function ProductDetailsPlaceholder() {
    return (
        <>
            <p className="ProductDetailPage-loading-status" role="status">Loading product…</p>
            <div className="ProductDetailPage-product" aria-hidden="true">
                <div className="ProductDetailPage-image ProductDetailPage-placeholder" />
                <div className="ProductDetailPage-placeholder-copy">
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-title" />
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-price" />
                    <div className="ProductDetailPage-placeholder" />
                    <div className="ProductDetailPage-placeholder ProductDetailPage-placeholder-short" />
                </div>
            </div>
        </>
    );
}
