import React from "react";
import {Link} from "react-router";
import "./Breadcrumb.style.scss";

export default function Breadcrumb({items}) {
    return (
        <nav className="Breadcrumb" aria-label="Breadcrumb">
            <ol>
                {items.map(({label, to}, index) => (
                    <li key={label} aria-current={to ? undefined : "page"}>
                        {index > 0 && <span aria-hidden="true">/</span>}
                        {to ? <Link to={to}>{label}</Link> : label}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
