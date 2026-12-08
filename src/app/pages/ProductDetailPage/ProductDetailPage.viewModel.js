import {useLocation, useParams} from "react-router";
import {useProductDetail} from "../../../hooks/useProductDetail.js";

// ADR10 (docs/ADR.md). Connect detail route state to the loader and breadcrumb.
export function useProductDetailPageViewModel() {
    const {id} = useParams();
    const {state} = useLocation();
    const detail = useProductDetail(id);
    const breadcrumbs = [
        {label: "Home", to: "/"},
        {label: "Products", to: {pathname: "/products", search: state?.listingSearch}},
        {label: "Product details"},
    ];

    return {
        id,
        detail,
        breadcrumbs
    };
}
