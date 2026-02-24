# Style Guide — MCP Server (Airbnb TypeScript)

This project follows the [Airbnb JavaScript/TypeScript Style Guide](https://github.com/airbnb/javascript) adapted for a TypeScript MCP server using ESM and Node.js.

---

## Table of Contents

1. [TypeScript](#typescript)
2. [Variables](#variables)
3. [Functions](#functions)
4. [Imports & Exports](#imports--exports)
5. [Objects](#objects)
6. [Arrays](#arrays)
7. [Strings](#strings)
8. [Async / Await](#async--await)
9. [Error Handling](#error-handling)
10. [Naming Conventions](#naming-conventions)
11. [File Structure](#file-structure)
12. [MCP Tool Conventions](#mcp-tool-conventions)
13. [Comments](#comments)

---

## TypeScript

- Enable `strict` mode in `tsconfig.json` — this project already does.
- Prefer `type` imports when the import is only used as a type.
- Never use `any`. Use `unknown` and narrow the type explicitly.
- Use explicit return types on exported functions and class methods.
- Prefer `interface` for object shapes that may be extended; use `type` for unions, intersections, and aliases.

```ts
// bad
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

// good — type-only import
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
```

```ts
// bad
function getData(): any { ... }

// good
function getData(): WeatherData { ... }
```

---

## Variables

- Always use `const`. Use `let` only when reassignment is necessary. Never use `var`.
- Declare one variable per `const`/`let` statement.
- Declare variables close to where they are first used.

```ts
// bad
var url = "https://api.open-meteo.com/v1/forecast";
let a = 1,
  b = 2;

// good
const url = "https://api.open-meteo.com/v1/forecast";
const a = 1;
const b = 2;
```

---

## Functions

- Use named `function` declarations for top-level register functions (better stack traces).
- Use arrow functions for callbacks, inline handlers, and anonymous functions.
- Keep functions small and focused — one responsibility per function.
- Always handle async errors (see [Error Handling](#error-handling)).

```ts
// bad — anonymous function as a tool registration export
export const registerAddTool = (server: McpServer) => { ... };

// good — named function declaration
export function registerAddTool(server: McpServer): void { ... }
```

```ts
// good — arrow function for callbacks
async ({ a, b }) => {
  return { content: [{ type: "text", text: String(a + b) }] };
};
```

---

## Imports & Exports

- Group imports in this order, separated by a blank line:
  1. Node built-ins (e.g. `node:path`)
  2. External packages
  3. Internal modules (`./`, `../`)
- Use `.js` file extensions in import paths (required for ESM/NodeNext).
- Prefer named exports over default exports.
- Use `type` imports for type-only values.

```ts
// bad
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { registerAddTool } from "./tools/add";

// good
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { registerAddTool } from "./tools/add.js";
import { registerWeatherTool } from "./tools/weather.js";
```

---

## Objects

- Use object shorthand for property and method definitions.
- Use computed property names when building keys dynamically.
- Use the spread operator (`...`) instead of `Object.assign` for shallow copies.
- Always place a trailing comma after the last property in multiline objects.

```ts
// bad
const params = { latitude: latitude, longitude: longitude };

// good
const params = { latitude, longitude };
```

```ts
// good — trailing commas
const weatherData = {
  temperature2m: current.variables(0)!.value(),
  relativeHumidity2m: current.variables(1)!.value(),
  windSpeed10m: current.variables(6)!.value(),
};
```

---

## Arrays

- Use array literals, not `new Array()`.
- Use spread (`...`) to copy arrays.
- Use array destructuring when accessing positional items.

```ts
// bad
const responses = new Array();

// good
const responses = await fetchWeatherApi(url, params);
const [response] = responses;
```

---

## Strings

- Use double quotes `"` for all strings (consistent with existing codebase).
- Use template literals for string interpolation — never concatenation.
- Avoid unnecessary escaping.

```ts
// bad
const msg = "Error fetching weather data: " + error.message;

// good
const msg = `Error fetching weather data: ${(error as Error).message}`;
```

---

## Async / Await

- Always use `async`/`await` over raw Promise chains.
- Never use `async` functions that do not actually `await` anything.
- Wrap `await` calls in `try/catch` or use a centralized error handler.

```ts
// bad
async ({ latitude, longitude }) => {
  return fetchWeatherApi(url, params).then((responses) => { ... });
};

// good
async ({ latitude, longitude }) => {
  try {
    const responses = await fetchWeatherApi(url, params);
    ...
  } catch (error) {
    ...
  }
};
```

---

## Error Handling

- Always handle errors in async tool handlers — return an error message in `content` instead of throwing.
- Cast caught errors to `Error` when accessing `.message`.
- Never swallow errors silently.

```ts
// bad
} catch (error) {
  console.error(error);
}

// good
} catch (error) {
  return {
    content: [
      {
        type: "text",
        text: `Error fetching weather data: ${(error as Error).message}`,
      },
    ],
  };
}
```

---

## Naming Conventions

| Thing                    | Convention              | Example                              |
| ------------------------ | ----------------------- | ------------------------------------ |
| Variables & functions    | `camelCase`             | `weatherData`, `registerWeatherTool` |
| Types & Interfaces       | `PascalCase`            | `WeatherData`, `ToolInput`           |
| Constants (module-level) | `camelCase`             | `const url = ...`                    |
| Files                    | `kebab-case`            | `style-checker.ts`, `weather.ts`     |
| Directories              | `kebab-case`            | `src/tools/`                         |
| Boolean variables        | `is`/`has`/`can` prefix | `isDay`, `hasError`                  |
| Register functions       | `register` prefix       | `registerAddTool`                    |

---

## File Structure

```
src/
  index.ts          # Server bootstrap and transport setup only
  tools/
    <tool-name>.ts  # One file per tool; exports a single registerXxxTool function
```

- `index.ts` must only bootstrap the server and register tools — no business logic.
- Each tool lives in its own file under `src/tools/`.
- Every tool file exports exactly one `registerXxxTool(server: McpServer): void` function.

---

## MCP Tool Conventions

- Tool names use `snake_case` (as required by the MCP protocol): `"get_weather"`, `"add"`.
- Always provide both `title` and `description` in the tool metadata.
- Use `zod` schemas for all `inputSchema` definitions — add `.describe()` to document each field.
- Return `content` as an array with at least one `{ type: "text", text: string }` item.
- Provide `structuredOutput` in addition to `content` for tools that return rich data.

```ts
// good
server.registerTool(
  "get_weather",
  {
    title: "Get Current Weather",
    description: "Get current weather data for a given latitude and longitude",
    inputSchema: {
      latitude: z.number().describe("Latitude coordinate"),
      longitude: z.number().describe("Longitude coordinate"),
    },
  },
  async ({ latitude, longitude }) => { ... },
);
```

---

## Comments

- Write comments to explain _why_, not _what_.
- Use `//` for single-line comments and `/* */` for block comments.
- Use JSDoc (`/** */`) on exported functions.
- Remove all `TODO` and `FIXME` comments before merging to main.

```ts
// bad — comments the obvious
// Create the server
const server = new McpServer({ name: "mcp-server", version: "1.0.0" });

// good — explains intent
/**
 * Registers the add tool, which sums two numbers and returns the result as text.
 */
export function registerAddTool(server: McpServer): void { ... }
```

---

> This guide is enforced via code review. Use ESLint with `eslint-config-airbnb-typescript` and Prettier to automate as much as possible.
