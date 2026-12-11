import React from "react";
import {RouterProvider} from "react-router/dom";
import {ApiProvider} from "../api/ApiProvider.jsx";
import {api} from "../api/fetchClient.js";
import {router} from "./routes.js";

export default function App() {
    return (
        <ApiProvider api={api}>
            <RouterProvider router={router} />
        </ApiProvider>
    );
}
