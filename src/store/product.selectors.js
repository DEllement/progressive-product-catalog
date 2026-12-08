import {LoadingStatus} from "../models/enums.ts";

export const selectProducts = (store) => store.products;
export const selectListingPage = (store) => store.page;
export const selectProductById = (store, id) => store.products.find((product) => product.id === id);
export const selectPaginationMeta = (store) => store.meta;
export const selectIsSummaryLoading = (store) => store.status === LoadingStatus.LOADING;
export const selectSummaryError = (store) => store.error;
export const selectIsEnriching = (store) => store.enrichmentStatus === LoadingStatus.LOADING;
export const selectEnrichmentError = (store) => store.enrichmentError;
export const selectDetail = (store) => store.detail;
