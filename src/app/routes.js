import {createBrowserRouter, redirect} from "react-router";
import ProductListingPage from "./pages/ProductListingPage/ProductListingPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage.jsx";

export const router = createBrowserRouter([
    {path: "/", loader: () => redirect("/products")},
    {path: "/products", Component: ProductListingPage},
    {path: "/products/:id", Component: ProductDetailPage},
]);
