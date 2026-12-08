import {createBrowserRouter} from "react-router";
import AppLayout from "./layouts/AppLayout/AppLayout.jsx";
import HomePage from "./pages/HomePage/HomePage.jsx";
import ProductListingPage from "./pages/ProductListingPage/ProductListingPage.jsx";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage.jsx";

export const router = createBrowserRouter([
    {
        Component: AppLayout,
        children: [
            {index: true, Component: HomePage},
            {path: "/products", Component: ProductListingPage},
            {path: "/products/:id", Component: ProductDetailPage},
        ],
    },
]);
