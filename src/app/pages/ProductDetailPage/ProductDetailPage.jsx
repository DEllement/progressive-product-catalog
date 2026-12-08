import React, {useState} from "react";
import {useLocation, useParams} from "react-router";
import {useProductDetail} from "../../../hooks/useProductDetail.js";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb.jsx";
import "./ProductDetailPage.style.scss";

function ProductDetailsPlaceholder() {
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

function ProductImageGallery({product}) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const images = product.images ?? [];

    return (
        <div className="ProductDetailPage-gallery">
            <img
                className="ProductDetailPage-image"
                src={images[selectedIndex] ?? product.thumbnail}
                alt={product.title}
            />
            {images.length > 1 && (
                <div className="ProductDetailPage-thumbnails" role="group" aria-label="Product photos">
                    {images.map((image, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-label={`Show photo ${index + 1} of ${images.length}`}
                            aria-pressed={index === selectedIndex}
                            onClick={() => setSelectedIndex(index)}
                        >
                            <img src={image} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function ProductDetails({id}) {
    const {product, isLoading, error} = useProductDetail(id);

    if (isLoading) return <ProductDetailsPlaceholder />;
    if (error) return <p role="alert">Couldn’t load this product.</p>;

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

export default function ProductDetailPage() {
    const {id} = useParams();
    const {state} = useLocation();

    return (
        <main className="ProductDetailPage">
            <Breadcrumb items={[
                {label: "Home", to: "/"},
                {label: "Products", to: {pathname: "/products", search: state?.listingSearch}},
                {label: "Product details"},
            ]} />
            <ProductDetails key={id} id={id} />
        </main>
    );
}
