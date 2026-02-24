import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAddTool } from "./tools/add.js";
import { registerStyleCheckerTool } from "./tools/style-checker.js";
import { registerWeatherTool } from "./tools/weather.js";

const server = new McpServer({
  name: "mcp-server",
  version: "1.0.0",
});

registerAddTool(server);
registerWeatherTool(server);

registerStyleCheckerTool(server);

const transport = new StdioServerTransport();
server.connect(transport);
