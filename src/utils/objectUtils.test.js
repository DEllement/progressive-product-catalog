import {expect, test} from "vitest";
import {pick} from "./objectUtils.js";

test("selects only requested own fields with defined values", () => {
    const source = Object.assign(Object.create({inherited: true}), {
        stock: 0,
        images: [],
        brand: undefined,
        title: "Not requested",
    });

    const selected = pick(source, ["stock", "images", "brand", "missing", "inherited"]);

    expect(selected).toStrictEqual({stock: 0, images: []});
    expect(selected.images).toBe(source.images);
});
