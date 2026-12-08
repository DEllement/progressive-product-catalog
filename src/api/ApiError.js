export class ApiError extends Error {
    constructor(response) {
        super(`Request failed with HTTP ${response.status} ${response.statusText}`.trim());
        this.name = "ApiError";
        this.status = response.status;
        this.url = response.url;
    }
}
