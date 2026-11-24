import type { Decorator, Preview } from "@storybook/angular";
import { storybookPreview } from "@mcasey10/foundry/targets/storybook/preview.mjs";
import { ANGULAR_PREVIEW } from "@mcasey10/foundry/targets/angular/stories";
import config from "../../foundry.config.json";
import tokens from "../../tokens/tokens.json";

// The Theme and Density toolbar, applyModes() and the shared parameters, from foundry.config.json and the tokens; with
// Storybook's Docs extractors off (ANGULAR_PREVIEW): Docs text and controls come from the definitions. The token CSS
// and the stories' CSS are angular.json's `styles`; zoneless is angular.json's experimentalZoneless.
const modes = storybookPreview({ config, tokens, ...ANGULAR_PREVIEW });

/**
 * Applies the toolbar's Theme and Density the way an application would: data-theme on the root element, and the
 * density class on the body (Default needs none; it is what :root declares). Body is the default text style.
 */
const withThemeAndDensity: Decorator = (story, context) => {
  modes.applyModes(context.globals);
  return story();
};

const preview: Preview = {
  decorators: [withThemeAndDensity],
  globalTypes: modes.globalTypes,
  initialGlobals: modes.initialGlobals,
  parameters: {
    ...modes.parameters,
    options: { storySort: { order: ["Components", ["Controls", "Input", "Data"]] } },
  },
};

export default preview;
