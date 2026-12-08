/**
 * Similar to lodash _.pick
 * @param source
 * @param fields
 * @returns {{[p: string]: any}}
 */
export function pick(source, fields) {
    return Object.fromEntries(
        fields
            .filter((field) => Object.hasOwn(source, field) && source[field] !== undefined)
            .map((field) => [field, source[field]]),
    );
}

