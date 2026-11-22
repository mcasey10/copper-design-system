import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";
import { storybookManager } from "@mcasey10/foundry/targets/storybook/manager.mjs";
import { designSystem } from "../../foundry.config.json";
import pkg from "../../package.json";

// The title "Copper <version>", kept as the browser tab's title too. Copper's Storybook isn't published, so the title
// links nowhere.
storybookManager({ addons, create, designSystem, version: pkg.version });
