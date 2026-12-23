// ⚠️ A DELIBERATELY BAD tool, kept only for comparison with the good notes
// tools in server.ts. It is not registered, so clients never see it. The
// comparison of the two is in this step's NOTES.md.
//
// To try it in the MCP Inspector, call registerBadTool(server) inside
// createServer() in server.ts, run `npm run dev`, and remove the call again
// before you deploy.
//
// Everything below is wrong on purpose. Each comment names the mistake.
import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";

export function registerBadTool(server: McpServer): void {
  server.registerTool(
    // Mistake 1: a vague name. "data" matches no words a user says ("note",
    // "customer", "save"), so a client that searches tools by the user's words
    // may never find it, and the model can't tell what it touches.
    "do_data",
    {
      // Mistake 2: no description and no title. The model must guess when to
      // use it and what the arguments mean.
      inputSchema: z.object({
        // Mistake 3: one tool for several jobs, picked by a free-text string.
        // The model may send "add", "new", "remove" or "show all", and a
        // harmless read shares one set of annotations with a delete.
        op: z.string(),
        // Mistake 4: loose, undescribed fields with no limits. Nothing says
        // which fields each op needs, and a 5 MB string is accepted.
        x: z.string().optional(),
        y: z.string().optional(),
      }),
      // Mistake 5: no annotations, so the host can't tell that this tool can
      // delete data and has no reason to ask the user first.
    },
    async ({ op, x, y }) => {
      if (op === "add") {
        // Mistake 6: the caller chooses the key, so it can overwrite any note.
        await env.NOTES.put(`note:${x}`, y ?? "");
        // Mistake 7: text only, no structured content, and nothing the model
        // can reuse (such as the new note's ID).
        return { content: [{ type: "text", text: "ok" }] };
      }
      if (op === "del") {
        await env.NOTES.delete(`note:${x}`);
        return { content: [{ type: "text", text: "ok" }] };
      }
      if (op === "get") {
        const value = await env.NOTES.get(`note:${x}`);
        // Mistake 8: user-written text returned with no label, so an
        // instruction hidden in a note reads like part of the answer.
        return { content: [{ type: "text", text: value ?? "ERR_404" }] };
      }
      // Mistake 9: an opaque error that is thrown, not returned. The model
      // learns nothing about what went wrong or how to fix the call.
      throw new Error("bad op");
    },
  );
}
