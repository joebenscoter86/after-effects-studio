import { z } from "zod";
export declare const LEVELS: readonly ["style", "world", "recipe"];
export type Level = (typeof LEVELS)[number];
/** How to call a piece, as the catalog has it: the file to load, the functions it defines and the call. */
export type PieceCall = {
    load: string;
    functions?: string[];
    signature: string;
};
/**
 * The rest of a piece's call, in library/pieces/calls.json by entry id: its options, what it returns, a short example
 * and notes; a world also its art slots (the pictures it is built from) and its camera stations.
 */
export type PieceCallDetail = {
    options: Array<{
        name: string;
        text: string;
    }>;
    returns: string | null;
    example: string;
    notes: string[];
    art?: Array<{
        slot: string;
        text: string;
    }>;
    stations?: Array<{
        id: string;
        text: string;
    }>;
};
/**
 * One catalog entry at any level. A recipe has a job (or is a build aid); a piece is a recipe that is runnable code;
 * a style entry is a style or a world.
 */
export type ArsenalEntry = {
    id: string;
    revision: string;
    name: string;
    line: string;
    status: "proven" | "unproven";
    kind: "technique" | "build-aid" | "unmatched" | "style" | "piece";
    level: Level;
    /** Other levels the entry serves (a world that is also a style). */
    also_level?: Level[];
    /** What the entry gives a piece, "key" or "key: word", from the catalog's provides vocabulary. */
    provides: string[];
    cost: {
        renderer: "classic" | "advanced-3d" | "blender";
        seconds_per_frame?: number;
        measured?: string;
    };
    composes: string[];
    shelf: "shipped" | "user";
    good_for?: string;
    /** Why an entry has no still; browse hides it unless asked. */
    no_still?: string;
    job: string | null;
    support: string[];
    mood: string[];
    needs: string[];
    duration: number | string | null;
    motion: string | null;
    difficulty: number | null;
    taught_by: number;
    /** Only on a variant: the id of the entry it is a variant of. */
    variant_of?: string;
    /** The ids of this entry's variants; empty when it has none. */
    variants: string[];
    section: {
        document: string;
        heading: string | null;
    };
    still: {
        path: string;
        sha256: string;
    } | null;
    /**
     * Styles only: the style block the pieces read (library/pieces/styles/<block>.json, PCS.use('<block>')); role house
     * (the default) or example for the blocks that are entries of their own; what is still open in it.
     */
    block?: string;
    role?: "house" | "example";
    default?: boolean;
    open?: string[];
    /** Pieces only: when to reach for it, the other pieces it loads itself, and how to call it. */
    use_for?: string;
    requires?: string[];
    call?: PieceCall;
    /** Pieces only: a data file the piece reads (a place's setting, slots and stations), relative to library/pieces/. */
    data?: string;
};
/** A recipe entry: the name the job query and its tests use. */
export type ArsenalRecipe = ArsenalEntry;
export type ArsenalCatalog = {
    vocab: string;
    version: string;
    jobs: string[];
    levels?: readonly Level[];
    provides?: Record<string, string[]>;
    entries: ArsenalEntry[];
};
export type BeatAsk = {
    vocab?: string;
    job: string;
    support?: string[];
    duration?: number;
    takeaway?: string;
    mood?: string[];
    assets?: Record<string, unknown> | string[] | "none";
    constraints?: {
        aspect?: string;
        theme?: string;
        palette?: string;
        status?: "proven" | "any";
    };
    exclude?: string[];
    limit?: number;
};
export type Candidate = Pick<ArsenalRecipe, "id" | "revision" | "name" | "line" | "status" | "needs" | "duration" | "motion" | "section"> & {
    still: string | null;
    fit: string;
    variants?: string[];
    variant_of?: string;
    kind?: "piece";
    call?: string;
};
export type FindAnswer = {
    vocab: string;
    version: string;
    results: Candidate[];
    relaxed?: string[];
};
/** A refusal the asker can act on (an unknown job, another vocab); the message says what is valid. */
export declare class ArsenalRefusal extends Error {
}
export declare function findTechniques(catalog: ArsenalCatalog, ask: BeatAsk): FindAnswer;
/** "material: glass" -> ["material", "glass"]; "depth" -> ["depth", null]; anything else null. */
export declare function parseProvides(p: string): [string, string | null] | null;
export declare const atLevel: (e: ArsenalEntry, level: Level) => boolean;
/** A word cut to its stem, so turns, turned and turning all read "turn" and flips and flipping read "flip". */
export declare function stem(word: string): string;
/** The stems a plain-words ask looks for: common words dropped, each stem once. */
export declare function queryWords(query: string): string[];
export type ProvidesAsk = {
    level?: string;
    provides?: string[];
    query?: string;
    shelf?: "shipped" | "user";
    status?: "proven" | "any";
    exclude?: string[];
    limit?: number;
};
export type EntrySummary = Pick<ArsenalEntry, "id" | "revision" | "level" | "also_level" | "name" | "line" | "status" | "kind" | "provides" | "needs" | "cost" | "section"> & {
    still: string | null;
    fit: string;
    variants?: string[];
    variant_of?: string;
    use_for?: string;
    call?: string;
};
export type ProvidesAnswer = {
    vocab: string;
    version: string;
    results: EntrySummary[];
    relaxed?: string[];
    words?: string[];
};
/**
 * Entries across levels by what they provide, by level and/or by plain words (query). Proven only unless status is
 * any (relaxed when that leaves nothing). With query, only the entries that carry the most of its words are kept
 * (every word when any entry has them all, else "words" is named in relaxed), pieces first among them. Then ranked by
 * how many asked provides an entry gives, then with a still before without, then catalog order; never by a
 * preferred look. A variant stands behind a parent that answers the same ask; one that alone gives what was asked
 * is found on its own and names its parent.
 */
export declare function findByProvides(catalog: ArsenalCatalog, ask: ProvidesAsk): ProvidesAnswer;
export type BrowseAsk = {
    level?: string;
    provides?: string[];
    shelf?: "shipped" | "user";
    page?: number;
    page_size?: number;
    include_unpictured?: boolean;
};
export type BrowseTile = {
    n: number;
    id: string;
    name: string;
    level: Level;
    also_level?: Level[];
    kind?: "piece";
    role?: "house" | "example";
    block?: string;
    provides: string[];
    status: ArsenalEntry["status"];
    no_still?: string;
    variant_of?: string;
};
export type BrowsePage = {
    vocab: string;
    version: string;
    level: Level | "all";
    provides?: string[];
    page: number;
    pages: number;
    page_size: number;
    total: number;
    hidden_without_still: number;
    tiles: BrowseTile[];
};
export declare const BROWSE_PAGE = 12;
export declare const BROWSE_PAGE_MAX = 24;
/**
 * One page of a level (or every level, styles first) as tiles: id, name and provides for each, in catalog order.
 * Entries with no still are hidden unless include_unpictured, and counted. A variant stands behind its parent unless
 * the parent is not on the page's list (a provides filter it alone meets); then it is a tile of its own.
 */
export declare function browseCatalog(catalog: ArsenalCatalog, ask?: BrowseAsk): BrowsePage;
export declare function loadCatalog(root?: string): ArsenalCatalog;
/** The job vocabulary (each job's id, group, name and one-line definition, and the two tags that are not jobs), the levels and the provides vocabulary. */
export declare function listJobs(root?: string): {
    vocab: string;
    groups: Record<string, string>;
    jobs: {
        id: string;
        group: string;
        name: string;
        definition: string;
    }[];
    tags: Record<string, string>;
    levels: readonly ("world" | "style" | "recipe")[];
    provides: Record<string, string[]>;
};
/** The most bytes of a piece's data file printed whole; a larger one is answered with its top-level keys and their sizes. */
export declare const DATA_BYTES = 16000;
/**
 * A piece's data file (r.data, relative to the library's pieces folder) for its get reply: one line for the head and
 * the block that goes after the call lines. A path that leaves the pieces folder (symbolic links followed) is
 * refused; a file that is missing or is not JSON gives a data_note line and no block; a file over DATA_BYTES gives a
 * data_note and its top-level keys with their sizes instead of its content.
 */
export declare function pieceData(data: string, root?: string): {
    head: string;
    block: string[];
};
/**
 * How to call a piece, not prose: the line that loads it (with this install's absolute library path), the call, its
 * options (and a world's art and stations), what it returns, a short example, the pieces it works with and its notes. The
 * options, art, stations, returns, example and notes are read from pieces/calls.json (LESSONS 83). The piece's file and calls.json are read through the manifest,
 * so a file that changed since the catalog was built is refused, never run. A piece with a data file (a place's setting,
 * slots and stations) says so in one head line and carries the file after its notes, so it does not push the call out of sight.
 */
export declare function pieceReply(r: ArsenalEntry, warning: string | null, catalog: ArsenalCatalog, root?: string): string;
/** One recipe's full text as a reply: a header line with id@revision, a warning when a pinned revision differs. */
export declare function recipeReply(id: string, revision: string | undefined, root?: string): string;
export declare const arsenalTool: import("./define-tool.js").ToolSpec<{
    action: z.ZodEnum<{
        find: "find";
        browse: "browse";
        get: "get";
        jobs: "jobs";
    }>;
    level: z.ZodOptional<z.ZodEnum<{
        world: "world";
        style: "style";
        recipe: "recipe";
    }>>;
    provides: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodArray<z.ZodString>]>>;
    query: z.ZodOptional<z.ZodString>;
    shelf: z.ZodOptional<z.ZodEnum<{
        user: "user";
        shipped: "shipped";
    }>>;
    page: z.ZodOptional<z.ZodNumber>;
    page_size: z.ZodOptional<z.ZodNumber>;
    include_unpictured: z.ZodOptional<z.ZodBoolean>;
    vocab: z.ZodOptional<z.ZodString>;
    job: z.ZodOptional<z.ZodString>;
    support: z.ZodOptional<z.ZodArray<z.ZodString>>;
    duration: z.ZodOptional<z.ZodNumber>;
    takeaway: z.ZodOptional<z.ZodString>;
    mood: z.ZodOptional<z.ZodArray<z.ZodString>>;
    assets: z.ZodOptional<z.ZodUnion<readonly [z.ZodRecord<z.ZodString, z.ZodUnknown>, z.ZodArray<z.ZodString>, z.ZodLiteral<"none">]>>;
    constraints: z.ZodOptional<z.ZodObject<{
        aspect: z.ZodOptional<z.ZodString>;
        theme: z.ZodOptional<z.ZodString>;
        palette: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodEnum<{
            any: "any";
            proven: "proven";
        }>>;
    }, z.core.$strip>>;
    exclude: z.ZodOptional<z.ZodArray<z.ZodString>>;
    limit: z.ZodOptional<z.ZodNumber>;
    id: z.ZodOptional<z.ZodString>;
    revision: z.ZodOptional<z.ZodString>;
}>;
//# sourceMappingURL=arsenal.d.ts.map