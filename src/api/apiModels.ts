export type ProductPageOptions = {
    limit?: number;
    skip?: number;
    signal?: AbortSignal;
};

export type ProductSummaryDto = {
    id: number;
    title: string;
    price: number;
    thumbnail: string;
};

// Full product fields used by the catalog.
export type ProductDto = ProductSummaryDto & {
    description: string;
    rating: number;
    stock: number;
    brand?: string;
    category: string;
    images: string[];
};

export type ProductPageResponse<T> = {
    products: T[];
    total: number;
    skip: number;
    limit: number;
};
