# Copper MCP server

A small, read-only [Model Context Protocol](https://modelcontextprotocol.io) server, named `copper`, that lets an AI
tool ask Copper what it contains and how to use it: its components, tokens, guidelines and patterns. It reads no
files: everything it answers from, a copy of Copper's files for AI tools (`ai/` in this repository), is built into it.

## What's public

Only the exported components, the token custom properties (`--cu-…`) and the text classes (`.cu-text-…`) are
public. A component's own classes and inner elements are not: never select, style or rely on them.

The application, never a component, sets `data-theme` on the root element (`patina`, the default, or `reference`)
and the density class (`cu-density-compact`) on an ancestor.

The server's instructions say the same to every AI tool that connects.

## Set up

It works with any MCP client: Claude Code, Claude Desktop, editors with MCP support, and others. It's one file,
`copper-mcp.js`, that runs on your machine and makes no network requests. Nothing is published yet: until the first
Release, build the file from this repository (see the last section) and use `mcp/dist/server.js` in its place.

### Where

Any terminal: PowerShell on Windows, Terminal on macOS, or the terminal in your editor. No administrator rights
needed. For step 3, the folder of the project that will use Copper.

### You need

- **Node.js 20 or later.** Check with `node --version`: it shows `v20` or higher. If not, get the LTS version from
  nodejs.org.
- **An AI tool that supports MCP servers.** Any MCP client works.

### Do

1. Download `copper-mcp.js` from the latest GitHub Release
   (https://github.com/mcasey10/copper-design-system/releases/latest/download/copper-mcp.js). Put it in a folder
   where it can stay, and note its full path.

2. Check that it runs. In any terminal, from any folder:

   ```bash
   node "/full/path/to/copper-mcp.js" --version
   ```

   It prints `Copper MCP server 0.1.0 · …`.

3. Register it with your AI tool, once, for the project that uses Copper:

   **Claude Code.** In a terminal, in the project's folder:

   ```bash
   claude mcp add --scope project copper -- node "/full/path/to/copper-mcp.js"
   ```

   **Any other MCP client.** Open the client's MCP settings file in your editor (its documentation says where), add a
   server with command `node` and argument the file's full path, save, and restart the client:

   ```json
   {
     "mcpServers": {
       "copper": { "command": "node", "args": ["/full/path/to/copper-mcp.js"] }
     }
   }
   ```

4. Check the connection: start your AI tool in the project's folder (in Claude Code, run `claude` there, then
   `/mcp`) and ask: "Which Copper component shows one fund in an account's fund list?" The first time it calls one of
   Copper's tools, Claude Code asks for permission: allow it.

### Scope

`--scope project` writes the server into the project's `.mcp.json`, so everyone who opens the project gets it, with
a path that must work for each of them. Claude Code asks each person to approve a project's servers the first time.
To have Copper in every project instead, use `--scope user`.

### It worked if

Your tool lists `copper` as connected, and answers Fund row (`Data/Fund row`, the Angular class `FundRow`) from the
server.

### If it didn't

- "node" not found: Node.js isn't installed, or the terminal was opened before it was. Install it, then open a new
  terminal.
- The server doesn't start: the path is wrong, or it has spaces and isn't in quotes. In JSON on Windows, write the
  path with forward slashes (/), not backslashes.

## Tools

Every tool is read-only and returns JSON.

| Tool | Arguments | Returns |
|---|---|---|
| `list_components` | `category` (optional): Controls, Data, Feedback, Input, Navigation or Overlay | Each component's Figma name, Angular class and one-line description |
| `get_component` | `name`: a Figma name (`Data/Fund row`), an Angular class (`FundRow`) or an id | The full entry: guidance, Figma properties, the Angular selector, inputs, models and outputs, states in code, and links |
| `get_tokens` | `collection` (optional), `mode` (optional) | With no arguments, the collections and their modes. With a collection, its tokens: name, CSS name, value, description |
| `get_token` | `name`: a Figma name (`surface/page`), a CSS name (`--cu-color-surface-page`), a DTCG path (`color.surface.page`) or a text style (`Body`) | One token: type, description, CSS name, what it aliases, and its value in every mode |
| `list_guidelines` | none | The 4 guideline sections and 3 patterns, each with a one-line summary |
| `get_guideline` | `section`: for example `Figures` | The section's rules |
| `get_pattern` | `name`: for example `Fund list` | The pattern: when to use it, when not to, and its numbered steps |
| `search` | `query`: a word or phrase | The best matches across components, guidelines, patterns and tokens, each with the tool to call next |

Names are matched by their letters and digits, so `fund row`, `Data/Fund Row` and `FundRow` all find the same
component. An unknown name returns an error that lists the closest matches.

`node copper-mcp.js --version` prints the server's version, the version and release date of the files it carries,
and a hash of them: `Copper MCP server <version> · export <version>, released <date> · data <hash>`.

## For maintainers: build it from this repository

From the repository's root, after `npm ci`, with Node.js 24.22.2 (the version CI uses):

```bash
npm run mcp:build
```

This writes `mcp/dist/server.js`, the file a Release attaches as `copper-mcp.js`: the server, the libraries it
needs, and a copy of `ai/`, in one file. Its data is copied from `ai/` each time it is built, so rebuild it after
the files change (`npm run export:ai`, then `npm run mcp:build`).

```bash
npm run mcp:typecheck
npm run mcp:test
```

`mcp:test` fails if the copy or the built file is older than `ai/`, if the built file contains any network code,
or if it doesn't run alone in an empty folder; it then makes the calls in `mcp/test/fixture.json`.
`npm run mcp:show -- "Data/Fund row"` prints each tool's description and a component's entry, for reading the
wording.
