// The factory: builds a brand-new MCP server and registers its tools.
// createMcpHandler calls this once per request, so nothing in here is ever
// shared between two requests (or two users).
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

export function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "0.1.0" });

  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Say hello to a person by name. Use this when the user asks you to greet, welcome or say hi to someone.",
      inputSchema: z.object({
        name: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe("The name of the person to greet, for example \"Ayesha\"."),
      }),
      outputSchema: z.object({ greeting: z.string() }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom's MCP server.`;
      // A short text for the model, plus the same data as structured content.
      return { content: [{ type: "text", text: greeting }], structuredContent: { greeting } };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Get the current date and time. Use this when the user asks what time or date it is, optionally in a specific city or timezone. Without a timezone it answers in UTC.",
      inputSchema: z.object({
        timezone: z
          .string()
          .max(64)
          .optional()
          .describe(
            "An IANA timezone name such as \"Asia/Karachi\", \"Europe/London\" or \"America/New_York\". Leave it out for UTC.",
          ),
      }),
      outputSchema: z.object({ timezone: z.string(), iso: z.string(), local: z.string() }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ timezone }) => {
      const tz = timezone ?? "UTC";
      const now = new Date();
      let local: string;
      try {
        local = new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          dateStyle: "full",
          timeStyle: "long",
        }).format(now);
      } catch {
        // An unknown timezone is the caller's mistake, so say how to fix it
        // instead of throwing an opaque error.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${tz}" is not a timezone I know. Use an IANA name such as "Asia/Karachi" or "Europe/London".`,
            },
          ],
        };
      }
      const result = { timezone: tz, iso: now.toISOString(), local };
      return { content: [{ type: "text", text: `It is ${local} (${tz}).` }], structuredContent: result };
    },
  );

  return server;
}
