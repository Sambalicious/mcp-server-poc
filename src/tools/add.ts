import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerAddTool(server: McpServer) {
  server.registerTool(
    "add",
    {
      title: "Adding Tool",
      description: "Adds two numbers together",
      inputSchema: {
        a: z.number(),
        b: z.number(),
      },
    },
    async ({ a, b }) => {
      return { content: [{ type: "text", text: String(a + b) }] };
    },
  );
}
