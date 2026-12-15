// Setup instructions, written once: the website's Install page (/install/) and its AI tools page (/ai-tools/#set-up)
// show them from here. The words follow the package's README (angular/package-readme.md) and the MCP server's README
// (mcp/README.md, "Set up"). Plain data.
// Every block answers the same questions, in the same order, so a reader never has to guess which console to use,
// which folder to be in, or what has to be set up first:
//   where   which console, and which folder (or "any folder")
//   need    each requirement, how to check it, and at most a one-line pointer to where it comes from. Never instructions
//   steps   Do: every action, as numbered steps in the order they're taken. A step is a list of parts: text, a command
//           (one per part), `choices` (alternatives side by side), or a `prompt` to ask an AI tool
//   scope   only where it matters, with the choice to make
//   worked  It worked if: only what the reader should see
//   next    what to do next, shown after It worked if
//   failed  the one or two most likely causes when it didn't
// A condition for skipping a step comes first, in the step's opening words. It worked if never introduces a step.
// Text may use `backticks` for code; an address in parentheses becomes a link.

import type { Prerequisite, SetupBlock } from "@mcasey10/foundry/format/setup";
import { AI_PAGE_URL, INSTALL_URL, MCP_SERVER_DOWNLOAD_URL, STORYBOOK_URL, packageUrl } from "./addresses";

const ANY_TERMINAL = "Any terminal: PowerShell on Windows, Terminal on macOS, or the terminal in your editor. No administrator rights needed.";

/** The package's file name for one version. */
const tarball = (version: string) => `copper-angular-${version}.tgz`;

/** Installing the Angular components into an application. */
export const installPackage = (version: string): SetupBlock => {
  const NODE: Prerequisite = {
    what: "Node.js 22.22.3 or later in Node 22, or 24.15 or later: what Angular 22 needs",
    check: "node --version",
    expect: "`v22.22.3`, `v24.15` or higher",
    get: "get the LTS version from nodejs.org.",
  };
  return {
    id: "install-copper-angular",
    title: "Install copper-angular",
    intro:
      "Nothing is published yet: until the first Release, make the file from Copper's repository with `npm run package`, " +
      `which writes \`angular/package/${tarball(version)}\`, and use it in step 1.`,
    where: `${ANY_TERMINAL} Open it in your Angular application's folder, the one with \`angular.json\`.`,
    need: [
      NODE,
      {
        what: "An Angular 22 application, version 22.2.5 or later: the version Copper was built and tested with",
        check: "npm ls @angular/core",
        expect: "`@angular/core@22.2.5` or a later 22.x",
        get: "make one with Angular's command line, `npx @angular/cli@22 new`, or move an older one to 22 with `ng update`.",
      },
    ],
    steps: [
      [
        {
          text:
            `Download \`${tarball(version)}\` from the GitHub Release (${packageUrl(version)}) into the application's ` +
            "folder. Commit the file, so others can install it too.",
        },
      ],
      [{ text: "Install it from there:" }, { command: `npm install ./${tarball(version)}` }],
      [
        {
          text:
            "Open `angular.json` in your editor and list Copper's two stylesheets in the application's global styles " +
            "(its build options' `styles`), before the application's own `src/styles.css`, then save:",
        },
        {
          command:
            '"styles": ["node_modules/copper-angular/fonts.css", "node_modules/copper-angular/styles.css", "src/styles.css"]',
        },
        {
          text:
            "`styles.css` holds the tokens (`--cu-…` custom properties) and the text style classes (`.cu-text-…`); " +
            "`fonts.css` loads Inter, with its font files and their license in `fonts/`. Each component brings its own CSS.",
        },
      ],
      [
        {
          text:
            "Use a component: each one is a standalone Angular component, so import its class into the component that " +
            "uses it. For example:",
        },
        {
          command:
            'import { Component } from "@angular/core";\nimport { Button } from "copper-angular";\n\n@Component({\n' +
            '  selector: "app-sale",\n  imports: [Button],\n  template: `<cu-button kind="primary" label="Review order" (press)="review()" />`,\n' +
            "})\nexport class Sale {\n  review() {}\n}",
        },
        {
          text:
            "To see it, import `Sale` in the root component (`src/app/app.ts`), add it to that component's imports, and put " +
            "`<app-sale />` in its template (`src/app/app.html`). Then run `npm start` and open the address it prints.",
        },
      ],
      [
        {
          text:
            "Choose the theme and density (skip this for Patina and Default, which need nothing). The application, never " +
            'a component, sets them: `data-theme="reference"` on the root element for Reference, and the class ' +
            "`cu-density-compact` on an ancestor for Compact.",
        },
      ],
    ],
    worked: [
      "`package.json` lists `copper-angular`, and the page shows a Review order button in Inter, in Patina's colors " +
        "(or Reference's, if you set it).",
    ],
    next: [
      `Next: each component's Docs page in Storybook (${STORYBOOK_URL}).`,
      `Using an AI coding tool? Next: connect it to Copper's MCP server (${AI_PAGE_URL}#set-up), then try the first prompt there.`,
    ],
    failed: [
      '"node" or "npm" not found: Node.js isn\'t installed, or the terminal was opened before it was. Install it, then open a new terminal.',
      "`ERESOLVE` mentioning `@angular/core`: the application isn't on Angular 22.2.5 or later. Check with `npm ls @angular/core`.",
      "No Inter, or no colors: the two stylesheets aren't in `angular.json`'s global styles. Stop `npm start` and run it again after changing it.",
    ],
  };
};

/** Setting up the MCP server for a project that uses Copper. Its id is the AI tools page's #set-up. */
export const mcpServer = (version: string): SetupBlock => ({
  id: "set-up",
  title: "Set up the MCP server",
  intro:
    "It works with any MCP client: Claude Code, Claude Desktop, editors with MCP support, and others. It's one file, " +
    "`copper-mcp.js`, that runs on your machine and makes no network requests. Nothing is published yet: until the " +
    "first Release, build the file from Copper's repository with `npm run mcp:build` and use `mcp/dist/server.js` in its place.",
  where: `${ANY_TERMINAL} For step 3, the folder of the project that will use Copper.`,
  need: [
    {
      what: "Node.js 20 or later",
      check: "node --version",
      expect: "`v20` or higher",
      get: "get the LTS version from nodejs.org.",
    },
    { what: "An AI tool that supports MCP servers", get: "Any MCP client works." },
    { what: "For step 5 only: an Angular application with copper-angular installed", get: `See Install copper-angular (${INSTALL_URL}).` },
  ],
  steps: [
    [
      {
        text:
          `Download \`copper-mcp.js\` from the latest GitHub Release (${MCP_SERVER_DOWNLOAD_URL}). Put it in a folder where it ` +
          "can stay, and note its full path.",
      },
    ],
    [
      { text: "Check that it runs. In any terminal, from any folder:" },
      { command: 'node "/full/path/to/copper-mcp.js" --version' },
      { text: `It prints \`Copper MCP server ${version} · …\`.` },
    ],
    [
      { text: "Register it with your AI tool, once, for the project that uses Copper:" },
      {
        choices: [
          {
            title: "Claude Code",
            text: "In a terminal, in the project's folder:",
            command: 'claude mcp add --scope project copper -- node "/full/path/to/copper-mcp.js"',
          },
          {
            title: "Any other MCP client",
            text:
              "Open the client's MCP settings file in your editor (its documentation says where), add a server with command " +
              "`node` and argument the file's full path, save, and restart the client:",
            command: `{
  "mcpServers": {
    "copper": { "command": "node", "args": ["/full/path/to/copper-mcp.js"] }
  }
}`,
          },
        ],
      },
    ],
    [
      {
        text:
          "Check the connection: start your AI tool in the project's folder (in Claude Code, run `claude` there, then " +
          '`/mcp`) and ask: "Which Copper component shows one fund in an account\'s fund list?" The first time it calls ' +
          "one of Copper's tools, Claude Code asks for permission: allow it.",
      },
    ],
    [
      {
        text:
          "Try a first prompt (skip it until the project is an Angular application with copper-angular installed). In " +
          "your AI tool, in the project's folder, ask:",
      },
      {
        prompt:
          "Using Copper, show a fund list for a fictional taxable account with three funds, using copper-angular, in the " +
          "application's root component. Look up the components and the Fund list pattern first.",
      },
      { text: "When it's done, run `npm start` in the project's folder (in a second terminal if your AI tool is in the first) and open the address it prints." },
    ],
  ],
  scope:
    "`--scope project` writes the server into the project's `.mcp.json`, so everyone who opens the project gets it, with " +
    "a path that must work for each of them. Claude Code asks each person to approve a project's servers the first time. " +
    "To have Copper in every project instead, use `--scope user`.",
  worked: [
    "Your tool lists `copper` as connected, and answers Fund row (`Data/Fund row`, the Angular class `FundRow`) from the server.",
    "With the first prompt, the tool looks up the components and the Fund list pattern before it writes code, and the page " +
      "shows the three funds as Copper's fund rows, under the fund table header.",
  ],
  next: [],
  failed: [
    '"node" not found: Node.js isn\'t installed, or the terminal was opened before it was. Install it, then open a new terminal.',
    "The server doesn't start: the path is wrong, or it has spaces and isn't in quotes. In JSON on Windows, write the path " +
      "with forward slashes (/), not backslashes.",
  ],
});
