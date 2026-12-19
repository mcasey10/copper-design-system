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

/**
 * Every story waits for Inter before it renders, so no story draws or measures text in a fallback font (Linux has no
 * system Inter, and its fallback is wider). A browser loads a web font only once text needs it, so the loader loads
 * each Inter face fonts.css declares (one per style the text styles use), waits for document.fonts.ready, and fails the
 * story if a face isn't loaded.
 */
const waitForInter = async () => {
  const faces: FontFace[] = [];
  document.fonts.forEach((face) => {
    if (face.family.replace(/["']/g, "") === "Inter") faces.push(face);
  });
  if (faces.length === 0) throw new Error("No Inter face is declared: fonts.css isn't loaded.");
  await Promise.all(faces.map((face) => face.load()));
  await document.fonts.ready;
  const missing = faces.filter((face) => face.status !== "loaded").map((face) => `${face.weight} ${face.style}`);
  if (missing.length) throw new Error(`Inter faces not loaded: ${missing.join(", ")}.`);
  return {};
};

const preview: Preview = {
  loaders: [waitForInter],
  decorators: [withThemeAndDensity],
  globalTypes: modes.globalTypes,
  initialGlobals: modes.initialGlobals,
  parameters: {
    ...modes.parameters,
    options: {
      storySort: {
        order: ["Introduction", "Foundations", ["Color", "Spacing and size", "Density", "Typography"], "Components", ["Controls", "Input", "Data"], "Examples", ["Vantage", ["App", "Screens", "Dialogs"]]],
      },
    },
  },
};

export default preview;
