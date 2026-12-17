import { z } from "zod";
import { defineTool, jsonResult } from "./define-tool.js";

// The host interprets the conversation. Keep the routing decision local and
// stateless so the tool works before a project exists, even in read-only mode.
export const briefTool = defineTool({
  name: "comp_room_brief",
  title: "Comp Room creative brief",
  group: "document",
  effect: "read",
  blockedInReadOnly: false,
  description:
    "Start a new Comp Room (CompRoom, Comprum) reel, video or motion commission here before editing. Works offline without Adobe. Check whether to ask for direction or proceed. Omit unknowns. A tool request, technical spec or footage alone leaves direction open. Skip for revisions and technical conversions.",
  inputShape: {
    takeaway: z
      .string()
      .trim()
      .min(1)
      .max(600)
      .optional()
      .describe(
        "What the viewer should understand or feel, from the request or an actual reading of the material.",
      ),
    control: z
      .enum(["open", "supplied", "delegated"])
      .optional()
      .describe(
        "Default open. Supplied means the creator gave a usable treatment, reference or style. Delegated means they explicitly asked you to choose or work autonomously.",
      ),
    creatorWords: z
      .string()
      .trim()
      .min(1)
      .max(1000)
      .optional()
      .describe(
        "Short excerpt of the creator's direction or delegation. Never use an inferred default, a transcript or the agent's pitch.",
      ),
  },
  handler: async ({ takeaway, control = "open", creatorWords }) => {
    const directed = control !== "open" && !!creatorWords;
    const missing = [
      ...(!takeaway ? ["viewer takeaway"] : []),
      ...(!directed ? ["creative direction"] : []),
    ];
    if (missing.length) {
      return jsonResult({
        status: "wait_for_creator",
        missing,
        next: [
          "Review the supplied material first. Resolve what you can from it. Ask only for what remains.",
          ...(!takeaway
            ? ["If the goal is still unclear, ask who should see it and what should land."]
            : []),
          ...(!directed
            ? [
                "Recommend an editorial choice and a distinctive action that grows out of a real moment. Explain why and offer a contrasting route. Ask about intent or taste, leaving the craft to the director. Invite their own reference or 'you decide'.",
              ]
            : []),
          "Wait for the reply before editing or rendering. Recheck the brief with the answer.",
        ],
      });
    }
    return jsonResult({
      status: "ready",
      brief: { takeaway, control, creatorWords },
      challenge: {
        when: "Before the first creative delivery, within the agreed scope, time and tools. Skip for technical work or a locked execution.",
        direction: "Before locking a new look, stage the same passage in two different visual worlds. Change the composition and how the audience discovers the idea. Test a signature moment through an ordinary beat at delivery quality. Respect supplied art direction.",
        study: "Render two treatments you would each seriously deliver for the same middle beat through its hand-off. Anchor each to a source cue. Give each a different action and a reason it might win. A plain control, cosmetic variation or extra layer alone cannot be the rival. In restrained work compete on performance, timing or omission.",
        compare: "Use desk.mjs challenge on matched studies. First judge each alone. If neither deserves delivery, use desk.mjs reject before expanding either. Name the strongest argument for the losing cut and the visible cost of the winner. If both feel interchangeable, change the action and retest once within budget. Keep an unresolved result explicit.",
        finish: "Carry the principle into a different beat. Inspect both moments in the actual export. Use desk.mjs decision per production-workflow to save the choice and proof frames. Disclose any missing checks. Keep the contest private.",
      },
      next: "Summarize the direction and mark your defaults. Read motion-language, production-workflow and brief-template via ae_library. Use ae_arsenal for the beats. Run the challenge in production-workflow before delivery. No extra approval round.",
    });
  },
});
