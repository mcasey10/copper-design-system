import type { StorybookConfig } from "@storybook/angular";
import { fileURLToPath } from "node:url";
import { storybookMain } from "@mcasey10/foundry/targets/storybook/main.mjs";

const config: StorybookConfig = {
  framework: { name: "@storybook/angular", options: {} },
  // The introduction first, then the Foundations pages and every component's stories (storySorts below sorts them).
  stories: ["../src/introduction.mdx", "../src/**/*.stories.ts"],
  // Foundry's shared settings: the Docs, Accessibility and pseudo-states addons; telemetry and onboarding off.
  ...storybookMain,
  // The sidebar's order: Introduction, Foundations, Components by category, then Examples.
  storySorts: [
    {
      order: ["Introduction", "Foundations", ["Color", "Spacing and size", "Density", "Typography"], "Components", ["Controls", "Input", "Data"], "Examples", ["Vantage", ["App", "Screens", "Dialogs"]]],
    },
  ],
  // No local path in the built Storybook (Foundry's check:paths reads it, site.storybook.scan): no source maps, which
  // hold the build folder's paths, and Babel's runtime helpers imported by a relative path, not the absolute one
  // Angular's build writes (relative-runtime-loader.cjs says why).
  webpackFinal: async (webpack) => {
    webpack.devtool = false;
    webpack.module ??= {};
    webpack.module.rules ??= [];
    webpack.module.rules.push({
      test: /\.[cm]?[jt]s$/,
      enforce: "post",
      loader: fileURLToPath(new URL("./relative-runtime-loader.cjs", import.meta.url)),
    });
    return webpack;
  },
};

export default config;
