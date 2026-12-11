export const selectProductsByPage = (page) => (store) => store.productsList[page];
export const selectProductsListMeta = (store) => store.productsListMeta;

export const selectProductById = (id) => (store) => {
    let product = null;
    const matchesId = (product) => product.id === id;
    const latestPage = store.productsListMeta?.page;
    product = store.productsList[latestPage]?.find(matchesId);
    if (product)
        return product;

    const latestPageKey = String(latestPage);
    for (const [page, products] of Object.entries(store.productsList)) {
        if (page === latestPageKey)
            continue;
        product = products.find(matchesId);
        if (product)
            return product;
    }
};
