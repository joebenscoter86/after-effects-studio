#!/usr/bin/env node
import { createRequire } from "node:module";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { runCli } from "./cli.js";
import { RUNTIME_DIR, instanceTargetFromEnv } from "./config.js";
import { errorResult } from "./errors.js";
import { denyTool, policySummary, readOnlyMode } from "./policy.js";
import { FileIpcTransport } from "./transport/FileIpcTransport.js";
import { pushRouteBanner } from "./transport/launcher.js";

// Load all operations into the registry (must run before catalog/do handle calls).
import "./operations/index.js";
import { ALL_TOOLS, type AnyTool } from "./tools/index.js";
import { briefTool } from "./tools/brief.js";
import { arsenalTool } from "./tools/arsenal.js";
import { libraryTool } from "./tools/library.js";

// Read the real package version at runtime so the server never self-reports a
// stale literal. dist/index.js sits one level below package.json in both the
// repo and the published tarball.
const require = createRequire(import.meta.url);
// A package may name its own server (the Claude package writes `serverName`); the Codex package keeps the default.
const { version, serverName } = require("../package.json") as { version: string; serverName?: string };

const transport = new FileIpcTransport();

const server = new McpServer({
  name: serverName ?? "after-effects-studio",
  version,
}, { instructions: "Comp Room (CompRoom, Comprum) directs and edits films. Default to local code for a movie unless the brief or deliverable calls for a native editor. Do not probe Adobe to start a film. For a new creative commission start with comp_room_brief before editing. If direction is open, pitch an idea grounded in the material and wait for the creator. Honor supplied direction or explicit delegation. Before the first creative delivery, independently test a stronger action in the middle of the film against the straightforward version. Follow the brief’s challenge and keep the better treatment. Respect locks, simple jobs and production limits. For code-only work use comp_room_brief, ae_library, ae_arsenal and the packaged scripts. These tools work without Adobe. FFmpeg alone does not fulfill a Comp Room request. Keep native applications out of discovery, rendering, review and delivery. Before designing or building motion, read ae_library documents motion-language, production-workflow and brief-template; load construction, camera-continuity, place-and-flight, assets-depth, type-evidence and worked-scenes as relevant. This craft foundation is the default for all styles, not an optional JoeB preset. Everything required is bundled; do not require the original repo, personal rig or assets. When planning shots, for a piece longer than one beat, browse the world level first and decide whether it has a place; then ask ae_arsenal per beat by the beat's job before building: it returns proven techniques with stills, and get reads the chosen recipe. Only for native After Effects work, inspect ae_context and discover exact operations with ae_catalog. eval.run enables custom ES3. A call that throws is rolled back and says whether that worked (details.rollback); a batch.run is rolled back only with stopOnError. Inspect failures, unconfirmed rollbacks and timeouts before retrying. Render and visually inspect actual artifacts, and distinguish technical success from visual quality. The paper/navy/vermilion JoeB appearance is optional." });

/**
 * MCP behaviour hints, derived from each tool's declared `effect` rather than
 * from a name list that has to be kept in sync by hand. `ae_do` declares
 * itself destructive: its real effect depends on the operation it dispatches,
 * and clients that see no annotation at all tend to treat a tool as safe.
 */
function annotationsFor(tool: AnyTool): { readOnlyHint?: boolean; destructiveHint?: boolean } {
  switch (tool.effect) {
    case "read":
      return { readOnlyHint: true };
    case "destructive":
      return { destructiveHint: true };
    case "write":
      return { destructiveHint: false };
  }
}

function register(tool: AnyTool): void {
  server.registerTool(
    tool.name,
    {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputShape,
      annotations: annotationsFor(tool),
    },
    async (args: unknown) => {
      try {
        return await tool.handler(args as any, transport);
      } catch (err) {
        // A handler throwing is a bug in this server, not a modelling error —
        // report it under its own code so it is never mistaken for a
        // retryable AE hiccup.
        return errorResult("TRANSPORT", err instanceof Error ? err.message : String(err), {
          details: { tool: tool.name },
          stack: err instanceof Error ? (err.stack ?? null) : null,
        });
      }
    },
  );
}

const skipped: string[] = [];
for (const tool of [briefTool, ...ALL_TOOLS, libraryTool, arsenalTool]) {
  const denial = denyTool(tool.name, tool.blockedInReadOnly);
  if (denial) {
    skipped.push(tool.name);
    continue;
  }
  register(tool);
}

/** One line on where calls will go, so a misrouted session is visible in the client's server log. */
async function instanceBanner(): Promise<string> {
  const named = instanceTargetFromEnv();
  const target = await transport.describeTarget();
  switch (target.mode) {
    case "pull":
      return `instance: ${target.instance.id} (resident agent${named ? `, AE_MCP_INSTANCE=${named}` : ", the only live one"})`;
    case "push":
      return pushRouteBanner();
    case "error":
      return `instance: UNRESOLVED — ${target.message}`;
  }
}

async function main(): Promise<void> {
  // With arguments the binary is a maintenance CLI (install-agent, instances,
  // …), not a server. MCP clients never pass any.
  const argv = process.argv.slice(2);
  if (argv.length > 0) {
    process.exitCode = await runCli(argv);
    return;
  }

  console.error(`[mcp-aftereffects] policy: ${policySummary()}`);
  console.error(`[mcp-aftereffects] mailbox: ${RUNTIME_DIR}`);
  console.error(`[mcp-aftereffects] ${await instanceBanner()}`);
  if (readOnlyMode()) {
    console.error(
      `[mcp-aftereffects] read-only mode — ${skipped.length > 0 ? `tools withheld: ${skipped.join(", ")}; ` : ""}` +
        "ae_do accepts only operations that cannot modify the project.",
    );
  } else {
    console.error(
      "[mcp-aftereffects] WRITE ACCESS IS ON — tools can create, mutate and delete project content. " +
        "Set AE_MCP_READONLY=1 for inspection-only sessions.",
    );
  }
  const stdio = new StdioServerTransport();
  await server.connect(stdio);
}

main().catch((err) => {
  process.stderr.write(`mcp-aftereffects fatal: ${err && err.stack ? err.stack : String(err)}\n`);
  process.exit(1);
});
