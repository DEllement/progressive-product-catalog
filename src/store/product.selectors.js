export const getProductsByPage = (page) => (store) => store.productsList[page];
export const selectProductsListMeta = (store) => store.productsListMeta;
