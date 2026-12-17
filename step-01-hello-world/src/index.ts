// The Worker's entry point. Cloudflare calls `fetch` for every HTTP request.
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once, when the Worker starts. This is safe because the handler holds
// no request data: it only knows *how* to build a server (the factory) and that
// it should answer at /mcp. Every request still gets its own fresh McpServer.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/mcp") {
      return mcpHandler(request, env, ctx);
    }
    // Anything else is not part of this server.
    return new Response("Not found. The MCP endpoint is /mcp.", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
