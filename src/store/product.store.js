import {create} from "zustand";

export const useProductStore = create((set) => ({
    productsList: {},
    productsListMeta: undefined,

    setPageProducts: (page, products, meta) => set((state) => ({
        productsList: {...state.productsList, [page]: products},
        productsListMeta: {...meta, page},
    })),

    // ADR3 (docs/ADR.md). Keep the summary order and merge only matching IDs.
    enrichProducts: (enrichedProducts, {page}) => set((state) => {
        const products = state.productsList[page];
        if (!products?.length) return state;

        const detailsById = new Map(enrichedProducts.map((product) => [product.id, product]));
        const mergedProducts = products.map((product) => {
            const enrichment = detailsById.get(product.id);
            return enrichment ? product.enrich(enrichment) : product;
        });

        return {productsList: {...state.productsList, [page]: mergedProducts}};
    }),
}));
