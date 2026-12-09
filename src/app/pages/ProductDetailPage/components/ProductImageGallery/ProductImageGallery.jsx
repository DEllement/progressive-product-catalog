import React, {useState} from "react";

export default function ProductImageGallery({product}) {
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
