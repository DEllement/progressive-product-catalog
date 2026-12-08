const currency = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});

export function formatProductPrice(price) {
    return currency.format(price);
}
