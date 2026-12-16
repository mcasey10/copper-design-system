import type { StorybookConfig } from "@storybook/angular";
import { storybookMain } from "@mcasey10/foundry/targets/storybook/main.mjs";

const config: StorybookConfig = {
  framework: { name: "@storybook/angular", options: {} },
  // The introduction first, then the Foundations pages and every component's stories (preview.ts sorts them).
  stories: ["../src/introduction.mdx", "../src/**/*.stories.ts"],
  // Foundry's shared settings: the Docs, Accessibility and pseudo-states addons; telemetry and onboarding off.
  ...storybookMain,
};

export default config;
