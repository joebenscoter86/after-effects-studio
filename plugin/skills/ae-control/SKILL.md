---
name: ae-control
description: Control local Adobe After Effects through this plugin's MCP server. Only use when the task calls for native After Effects work. Skip for code-only films and bundled reference lookups. Use for project inspection, compositions, layers, shapes, text, masks, effects, keyframes, expressions, footage, native scripting, saving, and rendering.
---

# Native After Effects control

1. Call `ae_version_info` and `ae_context`. Match the user's project; unsaved/untitled work is real work. Do not switch, save over, or close unrelated projects. Use IDs where names are ambiguous.
2. Call `ae_catalog` then the relevant category to discover exact arguments. Do not reuse legacy `ae_batch` cloud schemas. `ae_do` dispatches native operations and supports `batch.run`.
3. Prefer operations from the catalog. For custom builds, `eval.run` is enabled by this plugin and exposes the native ExtendScript API. Load `scripting` and relevant library code. AE.* runtime helpers are listed in context.
4. One coherent edit per call; inspect between dependent steps. A call that throws is rolled back before the error comes back; read `details.rollback` (`rolledBack`, `verified`, `left`) and inspect when it says false. A failure that is returned rather than thrown (`{ ok: false }`) and a batch without `stopOnError` keep their partial edits. A timed-out request may have executed, most often stuck behind an After Effects dialog. Inspect before retrying; never blindly replay a creation batch, and never undo again for a call that was rolled back. After any scripted render-queue change (render.add_to_queue, render.start, render.remove_item, render.list_templates, or eval code using the render queue), undo and rollback are refused for the session unless `acceptRenderQueueRisk: true`: After Effects 2027 has crashed on undo after such changes. Save before undoing, and prefer deleting what a call added over undoing it. Before a risky change in a saved project, `project.snapshot` keeps a numbered copy; `project.restore` reopens it without undo (library scripting, "Snapshots").
5. Never nest beginUndoGroup/endUndoGroup or invoke undo inside `eval.run`. Use project.open/new/undo/redo as dedicated catalog operations outside batches; opening/closing a project inside an undo group corrupts that group.
6. Confirm results with state inspection and rendered frames. Save only to the intended project. Saving and exports write files and are not undone by project undo.

## Portable local setup

The bundled runtime needs Node 24+ and an installed licensed After Effects. Run `node scripts/doctor.mjs` from the plugin root for diagnostics. macOS may prompt to permit Automation; AE must allow scripts to write files. `AE_MCP_EXE` selects a nonstandard AE install; `AE_MCP_READONLY=1` restricts mutations. See `README.md` for startup and limits.

The plugin supports AE's exposed scripting API. Third-party custom UI controls, effect-specific dialogs and Adobe licensing are not bypassed. Query installed effects and fonts; don't invent availability. Some custom values (such as a LUT file picker) require an existing animation preset or user UI action.

Use one controller at a time. The bundled native runtime serializes its own clients; unrelated CEP panels and the older Content shell bridge do not share that lock.

For a long or unattended run, read `unattended-runs` first: a locked screen leaves an After Effects dialog undismissable and every call hangs behind it; keep the screen unlocked, save before long renders and keep `aerender` as the fallback.

For green-screen keying, read `keying` in `ae_library` first: it gives the measure-key-measure procedure with `ae_render_frame` `screen` and `edge` and the `key.*` operations.

For portable text fitting/entrances, read typography-jsx and typography-technique before calling AESType. Helpers use explicit owned layer IDs, protect existing Source Text animation/expressions and report partial completion. Ordinary native text operations remain available for supported needs outside helper scope; inspect and verify them independently.
