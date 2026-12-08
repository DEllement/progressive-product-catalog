import React from "react";
import {useSearchParams} from "react-router";

export default function ProductListingPage() {
    const [searchParams] = useSearchParams();
    const requestedPage = Number(searchParams.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

    return (
        <main>
            <h1>Products</h1>
            <p>Page {page}</p>
        </main>
    );
}
