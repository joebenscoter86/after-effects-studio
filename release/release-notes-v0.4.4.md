# After Effects Studio and Comp Room v0.4.4

The technique cookbook grows from 85 proven recipes to 129, and from 76 stills to 171. Every beat job in the cookbook now has a proven recipe of its own except one, count-things. The 34 visual styles join the catalog as directions and 3D worlds, with a new picture view. `ae_arsenal find` now puts the recipes made for a job first.

- **44 more proven recipes**, accepted 2026-11-25 to 2026-11-28. Each was built in After Effects from the recipe alone and compared with its tutorial's result. The two composed recipes were compared with their parts' proofs.
  - **Show a real screen (7):**
    - a screenshot cut into one layer per element;
    - its pieces popping in one after another;
    - a line covered and typed over in a matched font;
    - a camera flyover with animated depth of field;
    - a tilted screenshot with tiled edges and a focus pull;
    - a brush-stroke reveal over talking footage;
    - an Optics Compensation warp-zoom.

    One more recipe chains these into a single shot.
  - **Introduce a tool (4):** a logo drawn by glowing coloured edge sweeps that spin in and meet, then the solid mark fading in under a hot highlight. The finished setup can swap in another logo or a name.
  - **Jobs that had no proven recipe until now:**
    - a before-and-after wipe with a thin edge line;
    - a red X built from two travelling lines;
    - a minutes:seconds countdown on a slider;
    - **fail, then fix:** the X on the wrong state, the wipe to the fixed one, and a tick on the result.
  - **Headlines and impact:**
    - an overshoot bounce on a word's drop-in;
    - a hand-traced script word that draws itself and glows;
    - a caption that fills word by word as it sharpens;
    - icon pop-ins and drop-ins settled by an expression bounce;
    - a round-capped line that draws on and wipes off.
  - **Light, depth and backdrops:**
    - an edge-only light outline;
    - stacked Glows on a thin line;
    - a glass button with a moving edge highlight;
    - a liquid orb;
    - a long soft shadow from a radial blur;
    - a frosted-glass pill;
    - concentric gradient discs from a Repeater;
    - a frosted bar refracting a smeared gradient.
  - **Also:**
    - a second notification pushing the first one back;
    - four buttons melting into one app-window card;
    - a page-turn reveal;
    - a counter retyped over a screenshot figure;
    - a typed note that deletes and retypes;
    - a duplicated and mirrored layout;
    - a glowing line drawn from a button;
    - a glossy pill button swinging up in 3D.
- **Composed recipes.** Two recipes are learned from no tutorial: they chain recipes that are already proven, and the catalog lists their parts. The fail-then-fix beat above is one of them.
- **The library in three levels.**
  - The catalog now holds directions (whole-piece looks), worlds (the four 3D styles) and recipes.
  - Every entry says what it provides (material, light, camera, type and so on), what it costs to render, and its still.
  - `ae_arsenal browse` (new) shows a level as labelled picture tiles.
  - `find` can search by level and by what an entry provides.
  - `get` reads any id, styles included.
- **Better shortlists in `ae_arsenal find`:**
  - A variant now comes up for a job its parent doesn't serve, and names its parent.
  - Recipes whose main job is the one asked for rank above entries that only support it.
  - A composed recipe ranks by its most-taught part.
- **For the repository:**
  - The channel learner gained lessons 36–78, each with its rule change and a test.
  - Recipes learned from no video live in `product/arsenal-drafts/composed.md`.
  - `product/explainer-cookbook-plan.md` tracks the tutorials learned so far and the ones next.

**Changes existing users will notice:**
- `ae_arsenal find` returns a different top result for seven jobs, now that recipes made for the job rank first: compare, fail-then-fix, introduce-tool, flag-a-problem, add-impact, move-camera and keep-it-alive. The composed screen recipe now makes show-real-screen's default five.
- `ae_arsenal browse` is new. `find` also takes `level` and `provides`, and `jobs` lists both vocabularies.
- In `catalog.json` the list is now called `entries` (it was `recipes`), and each entry gains `level`, `provides`, `cost`, `composes` and `shelf`. Pinned `<id>@<revision>` ids still resolve.
- No After Effects operation changed. The only runtime change is in `ae_arsenal`.

**Where it was built and checked.** The recipes were proven in Claude, through Comp Room, on the development Mac, with After Effects 2027. No Codex session has run them. The Codex package carries the same library and runtime.

**Verification for this release:**
- **The proven recipes:** each of the 44 new ones was built live in After Effects 2027 on the development Mac, from the recipe alone, reviewed and accepted.
- **Packaging and tests:**
  - `node release/build-claude-package.mjs --check` reports the package up to date;
  - the release tests, the channel-learner tests and the runtime's offline suite pass;
  - `claude plugin validate` passes for the marketplace and the package.
- **Not run for this release:** the evals, a separate-Mac install, any Codex session, and Windows.

Install Comp Room in Claude Code, or update it:

```text
claude plugin marketplace add joebenscoter86/after-effects-studio
claude plugin install comp-room@jb-technology

claude plugin marketplace update jb-technology
claude plugin update comp-room@jb-technology
```

Install or update After Effects Studio in Codex:

```text
codex plugin marketplace add joebenscoter86/after-effects-studio
codex plugin marketplace upgrade jb-technology
codex plugin add after-effects-studio@jb-technology
```

Start a new session after installing. See the [Comp Room README](https://github.com/joebenscoter86/after-effects-studio/blob/main/claude/comp-room/README.md) and the [Codex installation and permissions guide](https://github.com/joebenscoter86/after-effects-studio/blob/main/plugin/docs/local-install.md).
