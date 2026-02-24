import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { z } from "zod";

import { readFileSync } from "fs";

const path = "/Users/sambalicious/Desktop/codes/mcp-server-1";
const airbnbMarkdownPath = `${path}/style-guide.md`;

const airbnbMarkdown = readFileSync(airbnbMarkdownPath, "utf-8");

export function registerStyleCheckerTool(server: McpServer) {
  server.registerPrompt(
    "airbnb_style_guide",
    {
      title: "check_style",
      description:
        "Checks the style of a given text against the Airbnb style guide.",
      argsSchema: {
        code: z.string().describe("The code to check for style issues"),
      },
    },
    ({ code }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Check the following code for style issues based on the Airbnb style guide:\n\n${code}\n\nAirbnb Style Guide:\n\n=======${airbnbMarkdown}\n\n ${code}`,
          },
        },
      ],
    }),
  );
}
