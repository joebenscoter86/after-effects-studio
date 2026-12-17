/** One rest with reads, as the structure script reports it. */
export interface ReadingItemPayload {
    /** The layer read at the rest. */
    layer: string;
    /** The rest's station id. */
    rest: string;
    /** The comp the place (and its camera) is in. */
    place: string;
    /** The layer of the checked comp that lays the place in it, or null when the place is the checked comp. */
    via: string | null;
    /** The rest's middle, seconds in the checked comp (null when not worked out). */
    at: number | null;
    /** The page's line height, source pixels (its comment word lineh=). */
    lineh?: number;
    /** The scale the height was multiplied by (the nesting layer's y scale, as a fraction; 1 when not nested). */
    scale?: number;
    /** One line's height on screen, checked comp pixels. */
    lineHeightPx?: number;
    /** Why it was not measured. */
    error?: string;
}
export interface ReadingPayload {
    items: ReadingItemPayload[];
    /** A measuring null (or its solid) that could not be removed, one line each. */
    removeErrors?: string[];
}
/**
 * The floor at a comp `width` wide: the default (26 at 1080) scaled by width,
 * to the nearest whole pixel.
 */
export declare function scaledLineHeightFloor(width: number): number;
/** The section when the measure is not run. */
export declare function readingNotMeasured(readOnly: boolean, reason: string): Record<string, unknown>;
/**
 * `structure.reading` from the structure script's payload, and the notes it
 * adds (a measuring null left behind), which go in the report's own notes
 * once, not in the section too. `comp` is the checked comp: every
 * height is in its pixels.
 */
export declare function readingSection(payload: ReadingPayload | undefined, o: {
    comp: string;
    frameDuration: number;
    lineHeightBelow: number;
}): {
    section: Record<string, unknown>;
    notes: string[];
};
//# sourceMappingURL=check-comp-reading.d.ts.map