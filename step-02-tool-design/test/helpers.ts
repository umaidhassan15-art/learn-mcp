// Shared helper: sends one JSON-RPC message to /mcp and returns the JSON-RPC
// response. The server may answer as plain JSON or as a one-event stream
// (text/event-stream), so handle both.
import { exports } from "cloudflare:workers";
import { expect } from "vitest";

// The JSON-RPC reply's shape is whatever the server sends, and each test checks
// the parts it cares about, so `any` keeps the tests short and readable.
export async function callMcp(body: unknown): Promise<any> {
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

let nextId = 1;

/** Calls one tool and returns its result (content, structuredContent, isError). */
export async function callTool(name: string, args: Record<string, unknown>): Promise<any> {
  const reply = await callMcp({ jsonrpc: "2.0", id: nextId++, method: "tools/call", params: { name, arguments: args } });
  return reply.result ?? reply;
}
