// Proves the server keeps no state between requests: 20 calls to `greet`, all
// at the same moment, each with a different name. If anything about one request
// leaked into another, some reply would carry the wrong name.
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// Sends one JSON-RPC message to /mcp and returns the JSON-RPC response. The
// server may answer as plain JSON or as a one-event stream (text/event-stream),
// so handle both.
async function callMcp(body: unknown): Promise<any> {
  const response = await exports.default.fetch("http://localhost/mcp", {
    method: "POST",
    headers: {
      // A real client's HTTP library sets Host for us. This in-runtime call
      // doesn't, and the handler rejects requests without one (a guard against
      // DNS-rebinding attacks), so set it by hand.
      host: "localhost",
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  expect(response.status, text).toBe(200);
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const dataLine = text.split("\n").find((line) => line.startsWith("data: "));
    if (!dataLine) throw new Error(`No data in stream: ${text}`);
    return JSON.parse(dataLine.slice("data: ".length));
  }
  return JSON.parse(text);
}

describe("stateless MCP server", () => {
  it("lists both tools", async () => {
    const reply = await callMcp({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    const names = reply.result.tools.map((tool: { name: string }) => tool.name);
    expect(names).toEqual(expect.arrayContaining(["greet", "get_time"]));
  });

  it("gives 20 concurrent greet calls each their own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

    // Start all 20 requests before awaiting any of them, so they overlap.
    const replies = await Promise.all(
      names.map((name, i) =>
        callMcp({
          jsonrpc: "2.0",
          id: i + 1,
          method: "tools/call",
          params: { name: "greet", arguments: { name } },
        }),
      ),
    );

    replies.forEach((reply, i) => {
      expect(reply.id).toBe(i + 1);
      expect(reply.result.structuredContent.greeting).toContain(names[i]);
      // And no other user's name slipped in.
      for (const other of names) {
        if (other !== names[i]) {
          expect(reply.result.structuredContent.greeting).not.toMatch(new RegExp(`\\b${other}\\b`));
        }
      }
    });
  });
});
