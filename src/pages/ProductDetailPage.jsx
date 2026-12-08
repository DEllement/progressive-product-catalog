import React from "react";
import {useParams} from "react-router";

export default function ProductDetailPage() {
    const {id} = useParams();

    return (
        <main>
            <h1>Product {id}</h1>
        </main>
    );
}
