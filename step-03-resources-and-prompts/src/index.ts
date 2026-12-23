// The Worker's entry point. Cloudflare calls `fetch` for every HTTP request.
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once, when the Worker starts. This is safe because the handler holds
// no request data: it only knows *how* to build a server (the factory) and that
// it should answer at /mcp. Every request still gets its own fresh McpServer.
//
// The handler also owns `notify`, which sends change notifications to clients
// that hold a `subscriptions/listen` stream open on *this* handler. We hand the
// factory a small callback that uses it. The callback only runs later, inside
// a request, so `mcpHandler` already exists by then.
const mcpHandler = createMcpHandler(
  () => createServer({ onNotesChanged: () => mcpHandler.notify.resourcesChanged() }),
  {
    route: "/mcp",
    // Log problems the handler hits outside a normal reply, such as a
    // notification it could not deliver. They show in `npm run dev` and in
    // the Worker's logs, instead of disappearing silently.
    onerror: (error) => console.error("MCP handler error:", error.message),
  },
);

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
