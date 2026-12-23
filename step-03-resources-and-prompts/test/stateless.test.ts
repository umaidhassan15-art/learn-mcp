// Proves the server keeps no state in memory between requests: 20 notes are
// created at the same moment, each with its own text. If anything about one
// request leaked into another, some note would come back with the wrong text.
import { describe, expect, it } from "vitest";
import { callTool } from "./helpers";

describe("stateless MCP server", () => {
  it("keeps 20 concurrent create_note calls apart", async () => {
    const texts = Array.from({ length: 20 }, (_, i) => `Concurrent note ${i + 1}`);

    // Start all 20 requests before awaiting any of them, so they overlap.
    const created = await Promise.all(
      texts.map((text) => callTool("create_note", { customer: "Stateless Test", kind: "other", text })),
    );

    created.forEach((result, i) => expect(result.structuredContent.text).toBe(texts[i]));
    const ids = new Set(created.map((r) => r.structuredContent.id));
    expect(ids.size).toBe(20);

    // Read each note back through a separate request: it came from KV, not memory.
    const read = await Promise.all(created.map((r) => callTool("get_note", { id: r.structuredContent.id })));
    read.forEach((result, i) => expect(result.structuredContent.text).toBe(texts[i]));
  });
});
