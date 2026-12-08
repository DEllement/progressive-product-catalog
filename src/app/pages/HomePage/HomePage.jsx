import React from "react";
import {Link} from "react-router";
import "./HomePage.style.scss";

export default function HomePage() {
    return (
        <main className="HomePage">
            <div>
                <h1>Progressive Product Catalog</h1>
                <p>by Dany Ellement</p>
            </div>
            <Link to="/products">Browse products</Link>
        </main>
    );
}
