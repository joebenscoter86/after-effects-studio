/** Where inside a frame a capture is taken: a quarter in (see ae_render_frame FRAME_PICK). */
export declare const CHECK_FRAME_PICK = 0.25;
export declare function planJsx(compNameOrId: string | number): string;
/** A caption layer to switch off for a capture: its index and the name it was read under. */
export interface HideLayer {
    index: number;
    name: string;
}
/**
 * One chunk of frames. `factor` null leaves the comp's resolution as it is
 * (read-only mode); otherwise the comp is set to [factor, factor] for the
 * captures and put back in a finally, so a throw anywhere in between still
 * restores it. saveFrameToPng uses the factor in force when it is called
 * (measured live, AE 2027: [2, 2] wrote 540x960 and [4, 4] 270x480 from a
 * 1080x1920 comp), so restoring it at the end of the same script is safe;
 * Node still measures the PNG that comes back and works either way. Each
 * call returns at once and the files are written over the following seconds:
 * the settle wait in Node scales with the frame count.
 *
 * `hide` (the caption measure) switches those layers off for the captures:
 * every layer is checked to still carry the name it was read under before
 * anything changes (nothing changes when one does not), each layer's eye and
 * lock are recorded before it is touched, and the finally that puts the
 * resolution back puts every recorded switch back too, newest first. The
 * whole script is one undo group (the transport's), as the resolution
 * change is. Never asked in read-only mode.
 */
export declare function captureJsx(compNameOrId: string | number, frames: number[], paths: string[], factor: number | null, tryOcio: boolean, hide?: HideLayer[] | null): string;
export interface StructureOptions {
    /** The checked range, comp seconds from the comp's start: [from, to). */
    from: number;
    to: number;
    /** Regular sample step for bounds, seconds. */
    step: number;
    /** Inset of the safe area from each edge, comp pixels: [left, top, right, bottom]. */
    margins: [number, number, number, number];
    /** "text": text layers only; "all": every visible layer that has pixels. */
    boundsOf: "text" | "all";
    /** Bounds samples per layer at most (evenly thinned beyond it). */
    maxSamples: number;
    /** Findings and errors reported at most, per list. */
    maxItems: number;
    /** Properties visited at most while looking for expression errors. */
    maxProperties: number;
    /** The idle report's threshold, seconds; 0 skips collecting change times. */
    idleSeconds: number;
    /** Source of the regex that marks an expression as time-driven (IDLE_TIME_DRIVEN). */
    timeDriven: string;
    /** Names of the caption layers whose stretches and boxes the caption measure needs (none: not read). */
    captions?: string[];
    /** Measure the page read at each rest of a flight (adds and removes a null: never in read-only mode). */
    reading?: boolean;
}
/**
 * An enabled expression whose text matches this counts as changing all the
 * time, Source Text included. A heuristic, read from the text alone: an
 * expression that reads another layer's keyed property (thisComp.layer("x")
 * .position, say) changes when that layer does, but counts here as static,
 * and an expression that names `time` but holds still counts as changing.
 */
export declare const IDLE_TIME_DRIVEN: RegExp;
/** The name of the null the reading measure adds while it measures and then removes. */
export declare const READING_NULL = "__mcp_reading__";
/** The name of the null the caption measure adds to project readable things' boxes, then removes. */
export declare const UNDER_NULL = "__mcp_under__";
/**
 * The expression a transient 3D null carries to read one point of layer
 * `index` (its source rect's fraction fx across and fy down, plus dy source
 * pixels) in its comp's view: [x, y] where toComp puts it, and as the third
 * value the point's depth along the active camera's view (1 for a 2D layer,
 * or when the comp has no camera).
 */
export declare function underPointExpression(index: number, fx: number, fy: number, dy: number, threeD: boolean): string;
/**
 * The structure checks. Expressions in error are read last, and the
 * whole script runs after the capture pass. Measured live (AE 2027):
 * expressionError is filled in as soon as a broken expression is set, before
 * any render ("Expression disabled. Error at line ..."), and expressionEnabled
 * stays true. Whether it is filled in a project just opened and not yet
 * rendered is not known, so the read stays after the capture pass.
 */
export declare function structureJsx(compNameOrId: string | number, o: StructureOptions): string;
//# sourceMappingURL=check-comp-jsx.d.ts.map