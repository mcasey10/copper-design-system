# The demo kit

A test of what Copper publishes: can an AI tool, working for a team outside Copper, build a product's screens from the
Angular package and the MCP server alone? A fresh session in an empty app gets the kit and one product request, and
builds Vantage, a fictional tool for selling from an investment account. It can't read this repository, the Figma
files or the web.

Copper supplies the components and the guidance. The design, the sample data and the tax engine come from the product
team's earlier app. Claude Code drafted the request from the team's product documents, and the team reviewed it.

## What's here

| | |
|---|---|
| `template/` | What the kit is built from: an empty Angular app with its `package-lock.json`, the session's `CLAUDE.md`, `.mcp.json` and `.claude/settings.json` |
| `kit.local.example.json` | A model for `kit.local.json`, this computer's own setting: where the kit is built, the design pictures' folder, and the folders the session must not read |

Four parts of the kit come from elsewhere:

- **The sample data**, `data/vantage-2026-04.json`, is written from `definitions/sample.ts` by
  `npm run export:vantage-data`. `npm run check:vantage-data` fails if it is out of date.
- **The tax engine** is `angular/src/examples/vantage/engine/`, copied whole. `npm run test:engine` runs its tests.
- **The request** is `angular/src/examples/vantage/request.md`, word for word the one the first build was given. What its
  review changed afterwards, in the app and in the engine, isn't in it.
- **The design pictures** aren't in this repository. `kit.local.json` names their folder, so the kit is always built
  outside the repository too.

## Build the kit

1. Copy `kit.local.example.json` to `kit.local.json` and fill it in: the folder to build in (`out`), the design
   pictures' folder (`files`), and the folders (`denyPaths`) and single files (`denyFiles`) the session must not read:
   this repository, and anything else on the computer it could learn Copper from. `kit.local.json` is never committed,
   so the paths exist only on this computer and in the built kit's settings.
2. From the repository's root, with Node.js 24.22.2:

```bash
npm run demo:kit
```

This builds the package and the MCP server, checks the data file, and writes the kit:

```
copper-angular-<version>.tgz   the Angular package
mcp/server.js                  the MCP server, one file
data/vantage-2026-04.json      the sample data
src/engine/                    the tax engine
design/*.png                   the design pictures
request.md                     the request
package.json, package-lock.json, angular.json, tsconfig.json, tsconfig.app.json, src/   an empty app
CLAUDE.md                      the rules of the session
.mcp.json                      the copper server, and no other
.claude/settings.json          denies the web, the Figma servers, Claude in Chrome, the claude.ai connectors,
                               changes to the engine, the data, the pictures and the request, and the folders in
                               kit.local.json
```

The lockfile in `template/` records the package's hash, so the build stops if the package has changed. To write it
again, after `npm run demo:kit` has failed on it: delete `template/package-lock.json`, build again, run `npm install`
in a copy of the kit, and copy its `package-lock.json` back to `template/`, with the tarball's file name replaced by
`COPPER_ANGULAR_TARBALL`.

## Run the demo

1. Copy the kit to a new folder that none of the denied folders contains: a denied folder's rule covers everything in
   it, the kit too.
2. In that folder, install the app's dependencies, exactly as the lockfile lists them (the one step that uses the
   network):

```bash
npm ci
```

3. Start a session there with only the kit's MCP server and the kit's own settings:

```bash
claude --strict-mcp-config --mcp-config .mcp.json --setting-sources "project,local"
```

4. In the session, run `/mcp` and confirm `copper` is the only server, connected, with 8 tools.
5. Paste the request, the whole of `request.md`.

## The session's record

`npm run demo:extract -- <transcript.jsonl> --banned <file>` writes `docs/demo/session.json` from the session's
transcript: the request's opening, each call to the MCP server with its answer shortened, the session's short notes, and
what its other steps were for. The transcript itself is never committed, and the list of banned terms is kept outside the
repository. `npm run check:demo-session` checks the record, and the website's Watch it build page replays it.

## How the session is kept to the kit

- **MCP servers.** `--strict-mcp-config` loads only the server in the kit's `.mcp.json`. The settings also deny the
  Figma servers, Claude in Chrome and the claude.ai connectors by name, in case the session is started another way.
- **The web.** The settings deny `WebFetch` and `WebSearch`.
- **Files.** The settings deny reading and editing the folders in `kit.local.json`, and changing the engine, the data,
  the pictures and the request.
- **What this doesn't cover.** Deny rules apply to the file and web tools, not to every shell command, and the session
  needs the shell for `npm`. So the session's transcript is read afterwards, and every file it touched outside its
  folder and every network call is listed.
