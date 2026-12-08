import type {ProductDto, ProductSummaryDto} from "../api/apiModels.ts";
import {Product, type ProductEnrichment} from "../models/Product.ts";
import {pick} from "./objectUtils.js";

const EnrichedFields = ["description", "rating", "stock", "brand", "category", "images"] as const;

export function toProductSummary({id, title, price, thumbnail}: ProductSummaryDto): Product {
    return new Product({id, title, price, thumbnail});
}

export function toProductEnrichment(product: ProductDto): ProductEnrichment {
    return {id: product.id, ...pick(product, EnrichedFields)};
}

export function toFullProduct(product: ProductDto): Product {
    return toProductSummary(product).enrich(toProductEnrichment(product));
}


