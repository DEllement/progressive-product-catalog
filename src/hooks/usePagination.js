import {useEffect} from "react";

/**
 * Calculates page boundaries and reports navigation or out-of-range corrections.
 * @param {number} page
 * @param {{total: number, limit: number} | undefined} meta
 * @param {(page: number, reason?: "correction") => void} onPageChange
 * @param {() => void} [cancelLoading]
 */
export function usePagination(page, meta, onPageChange, cancelLoading) {
    const totalItems = meta?.total ?? 0;
    const totalPages = meta ? Math.ceil(totalItems / meta.limit) : undefined;
    const lastValidPage = totalPages === undefined ? undefined : Math.max(1, totalPages);

    useEffect(() => {
        if (lastValidPage !== undefined && page > lastValidPage) {
            cancelLoading?.();
            onPageChange(lastValidPage, "correction");
        }
    }, [page, lastValidPage, onPageChange, cancelLoading]);

    function goToPage(target) {
        if (!Number.isSafeInteger(target)) return;

        const next = Math.max(1, Math.min(target, lastValidPage ?? page));
        if (next === page) return;

        cancelLoading?.();
        onPageChange(next);
    }

    return {
        page,
        totalPages,
        totalItems,
        hasPrevious: page > 1,
        hasNext: totalPages !== undefined && page < totalPages,
        nextPage: () => goToPage(page + 1),
        previousPage: () => goToPage(page - 1),
    };
}
