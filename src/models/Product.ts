const currency = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});

export type ProductSummary = {
    id: number;
    title: string;
    price: number;
    thumbnail: string;
};

export type ProductDetails = {
    description?: string;
    rating?: number;
    stock?: number;
    brand?: string;
    category?: string;
    images?: string[];
};

export type ProductEnrichment = {id: number} & ProductDetails;

export class Product {
    #isEnriched = false;

    readonly id: number;
    readonly title: string;
    readonly price: number;
    readonly thumbnail: string;
    declare readonly description?: string;
    declare readonly rating?: number;
    declare readonly stock?: number;
    declare readonly brand?: string;
    declare readonly category?: string;
    declare readonly images?: string[];

    constructor(product: ProductSummary) {
        this.id = product.id;
        this.title = product.title;
        this.price = product.price;
        this.thumbnail = product.thumbnail;
    }

    get formattedPrice(): string {
        return currency.format(this.price);
    }

    get isEnriched(): boolean {
        return this.#isEnriched;
    }

    get hasRating(): boolean {
        return this.isEnriched && Number.isFinite(this.rating);
    }

    get hasStock(): boolean {
        return this.isEnriched && Number.isFinite(this.stock);
    }

    get hasFacts(): boolean {
        return Boolean(this.brand || this.category || this.rating != null || this.stock != null);
    }

    enrich({id, ...fields}: ProductEnrichment): Product {
        if (id !== this.id)
            throw new Error("Invalid product id " + this.id);

        if (Object.keys(fields).length === 0) return this;

        const product = Object.assign(new Product(this), this, fields);
        product.#isEnriched = true;
        return product;
    }
}
