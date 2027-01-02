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
 * A story of whole screens (`parameters: { wholeScreen: true }`) takes all of a phone's screen, behind the notch and the
 * home bar too, and its components keep clear of them (env(safe-area-inset-…), which is 0 without viewport-fit=cover). An
 * application says so in its page's own viewport tag. Every other story keeps the page as Storybook writes it.
 */
const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
const asWritten = viewport?.content ?? "";
const withWholeScreen: Decorator = (story, { parameters }) => {
  const content = parameters["wholeScreen"] ? `${asWritten}, viewport-fit=cover` : asWritten;
  if (viewport && viewport.content !== content) viewport.content = content;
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

/**
 * A hover style applies only where a real pointer can hover (`@media (hover: hover) and (pointer: fine)`), so a story that
 * forces hover would show nothing on a phone, or in a browser on a computer without a mouse, as the checks' can be. Each
 * of those rules gets a copy right after it, outside the condition, for the class the pseudo-states addon sets on a forced
 * element (.pseudo-hover), and only for it: a real tap matches nothing more than it does in an application. Angular adds a
 * component's styles to the page when the component is first drawn, so they are read as they come.
 */
const showForcedHover = (sheet: CSSStyleSheet | null) => {
  if (!sheet) return;
  for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
    const rule = sheet.cssRules[i];
    if (!(rule instanceof CSSMediaRule) || !rule.conditionText.includes("(hover: hover)")) continue;
    const forced = [...rule.cssRules]
      .filter((inner) => inner instanceof CSSStyleRule)
      .map((inner) => `${inner.selectorText.replace(/:hover\b/g, ".pseudo-hover")} { ${inner.style.cssText} }`);
    sheet.insertRule(`@media all { ${forced.join(" ")} }`, i + 1);
  }
};
new MutationObserver((changes) => {
  for (const { addedNodes } of changes) for (const node of addedNodes) if (node instanceof HTMLStyleElement) showForcedHover(node.sheet);
}).observe(document.head, { childList: true });

const preview: Preview = {
  loaders: [waitForInter],
  decorators: [withThemeAndDensity, withWholeScreen],
  globalTypes: modes.globalTypes,
  initialGlobals: modes.initialGlobals,
  parameters: modes.parameters,
};

export default preview;
