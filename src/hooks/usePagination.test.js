// @vitest-environment jsdom

import {act, cleanup, renderHook} from "@testing-library/react";
import {afterEach, describe, expect, test, vi} from "vitest";
import {usePagination} from "./usePagination.js";

const threePages = {total: 33, limit: 16};

function renderPagination(page, meta) {
    const onPageChange = vi.fn();
    const rendered = renderHook(({page, meta}) => usePagination(page, meta, onPageChange), {
        initialProps: {page, meta},
    });

    return {...rendered, onPageChange};
}

afterEach(cleanup);

describe("usePagination", () => {
    test("cannot advance while the product count is unknown", () => {
        const {result, onPageChange} = renderPagination(1, undefined);

        expect(result.current).toMatchObject({
            page: 1,
            totalPages: undefined,
            totalItems: 0,
            hasPrevious: false,
            hasNext: false,
        });
        act(() => result.current.nextPage());

        expect(onPageChange).not.toHaveBeenCalled();
    });

    test("uses the supplied page and rounds up the page count", () => {
        const {result} = renderPagination(2, threePages);

        expect(result.current).toMatchObject({
            page: 2,
            totalPages: 3,
            totalItems: 33,
            hasPrevious: true,
            hasNext: true,
        });
    });

    test("reports the requested page and updates when the caller supplies it", () => {
        const {result, rerender, onPageChange} = renderPagination(1, threePages);

        act(() => result.current.nextPage());
        expect(onPageChange).toHaveBeenLastCalledWith(2);
        expect(result.current.page).toBe(1);

        rerender({page: 2, meta: threePages});
        expect(result.current.page).toBe(2);
        act(() => result.current.previousPage());
        expect(onPageChange).toHaveBeenLastCalledWith(1);
    });

    test.each([
        [1, "previousPage", false, true],
        [3, "nextPage", true, false],
    ])("stays on page %i when the unavailable control is called", (page, method, hasPrevious, hasNext) => {
        const {result, onPageChange} = renderPagination(page, threePages);

        expect(result.current).toMatchObject({hasPrevious, hasNext});
        act(() => result.current[method]());

        expect(onPageChange).not.toHaveBeenCalled();
    });

    test("reports an out-of-range page correction after the product count arrives", () => {
        const {rerender, onPageChange} = renderPagination(9, undefined);

        expect(onPageChange).not.toHaveBeenCalled();
        rerender({page: 9, meta: threePages});

        expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3, "correction");
    });

    test("keeps an in-range page when the product count shrinks", () => {
        const {result, rerender, onPageChange} = renderPagination(2, threePages);

        rerender({page: 2, meta: {total: 17, limit: 16}});

        expect(result.current).toMatchObject({page: 2, totalPages: 2, hasNext: false});
        expect(onPageChange).not.toHaveBeenCalled();
    });
});
