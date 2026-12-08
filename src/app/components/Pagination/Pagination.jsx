import React from "react";
import "./Pagination.style.scss";

const Pagination = (props) => {
    const disabled = props.disabled ?? false;

    return (
        <nav className="Pagination" aria-label="Product pagination">
            <button type="button" onClick={props.previousPage} disabled={disabled || !props.hasPrevious}>
                Previous
            </button>
            <span className="Pagination-infos">
                Page {props.page}{props.totalPages > 0 && ` of ${props.totalPages}`}
            </span>
            <button type="button" onClick={props.nextPage} disabled={disabled || !props.hasNext}>
                Next
            </button>
        </nav>
    );
};

export default Pagination;
