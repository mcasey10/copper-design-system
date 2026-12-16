// The Foundations pages in Storybook (Foundations/*), in the form of Sterling's: Color, Spacing and size, Density and
// Typography. Every table is drawn from tokens/tokens.json, and every name from foundry.config.json's naming rules, so
// the pages always match the tokens. Swatches and samples use the CSS custom properties, so they follow the Theme and
// Density toolbar. Stories only: not part of the copper-angular package (tsconfig.app.json leaves this folder to the
// stories' typecheck, which reads JSON).
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { classModes, collectionIn, defaultModeIn, modesIn } from "@mcasey10/foundry/tokens/modes.mjs";
import { namesFor } from "@mcasey10/foundry/tokens/names.mjs";
import config from "../../../foundry.config.json";
import tokenFile from "../../../tokens/tokens.json";

type Group = Record<string, unknown>;
const TOKENS = tokenFile as unknown as Record<string, Group>;
const { cssVar, cssClass } = namesFor(config.tokens.prefix);

/** A group's tokens, without its "$" keys ($modes, $notes, $descriptions). */
const entries = <T>(group: Group): [string, T][] => Object.entries(group).filter(([key]) => !key.startsWith("$")) as [string, T][];
/** A group's descriptions: the Use column. */
const descriptions = (group: string): Record<string, string> => (TOKENS[group]["$descriptions"] ?? {}) as Record<string, string>;
/** "{stone/50}" → "stone/50"; a raw value as it is. */
const aliasOf = (value: string): string => /^\{(.+)\}$/.exec(value)?.[1] ?? value;
/** A token's custom property, by its group's naming rule in foundry.config.json (css.groups). */
const groupVar = (group: keyof typeof config.css.groups, name: string): string => cssVar(config.css.groups[group].name.replace("{name}", name));
/** A text style's class: "Body-strong" → "cu-text-body-strong". */
const textClass = (name: string): string => cssClass(config.css.textClass.replace("{name}", name));

const colorCollection = collectionIn(config, "color");
const densityCollection = collectionIn(config, "density");
const COLOR_MODES: string[] = modesIn(TOKENS, colorCollection);
const DENSITY_MODES: string[] = modesIn(TOKENS, densityCollection);
const DEFAULT_DENSITY: string = defaultModeIn(TOKENS, densityCollection);
const DENSITY_CLASSES = classModes(config, TOKENS, densityCollection);

interface ModedRow {
  name: string;
  /** Each mode's value: the primitive or scale step it aliases. */
  values: string[];
  cssVar: string;
  use: string;
}

const COLORS: (ModedRow & { swatch: string })[] = entries<Record<string, string>>(TOKENS["color"]).map(([name, modes]) => ({
  name,
  values: COLOR_MODES.map((mode) => aliasOf(modes[mode])),
  cssVar: groupVar("color", name),
  swatch: `var(${groupVar("color", name)})`,
  use: descriptions("color")[name] ?? "",
}));

const PRIMITIVES = entries<Record<string, string>>(TOKENS["primitives"]).map(([ramp, steps]) => ({
  ramp,
  steps: Object.entries(steps).map(([step, hex]) => ({ step, hex, swatch: `var(${groupVar("primitives", `${ramp}/${step}`)})`, label: `${ramp}/${step}: ${hex}` })),
}));

interface ScaleRow {
  name: string;
  value: string;
  cssVar: string;
  /** A radius shows as a rounded box, a stroke as a line of that thickness, anything else as a bar of that length. */
  preview: "box" | "line" | "bar";
  size: string;
  use: string;
}

const scale = (group: "spacing" | "size"): ScaleRow[] =>
  entries<number>(TOKENS[group]).map(([name, value]) => ({
    name,
    value: `${value}px`,
    cssVar: groupVar(group, name),
    preview: name.startsWith("radius/") ? "box" : name.startsWith("stroke/") ? "line" : "bar",
    size: `var(${groupVar(group, name)})`,
    use: descriptions(group)[name] ?? "",
  }));

const DENSITY: ModedRow[] = entries<Record<string, string>>(TOKENS["density"]).map(([name, modes]) => ({
  name,
  values: DENSITY_MODES.map((mode) => aliasOf(modes[mode])),
  cssVar: groupVar("density", name),
  use: descriptions("density")[name] ?? "",
}));

interface TextStyle {
  fontSize: number;
  lineHeight: number;
  fontStyle: string;
  letterSpacing?: number;
  tabularFigures?: boolean;
  textDecoration?: string;
  textCase?: string;
}

const TEXT_STYLES = entries<TextStyle>(TOKENS["typography"]["styles"] as Group).map(([name, style]) => ({
  name,
  className: textClass(name),
  specimen: style.tabularFigures ? "1,234,567.89" : "Copper design system",
  size: `${style.fontSize} / ${style.lineHeight}`,
  weight: [
    style.fontStyle,
    style.tabularFigures ? "tabular figures" : "",
    style.textDecoration ? "underlined" : "",
    style.textCase === "UPPER" ? "uppercase" : "",
    style.letterSpacing ? `letter spacing ${style.letterSpacing}px` : "",
  ].filter(Boolean).join(", "),
}));

@Component({
  selector: "cu-docs-color",
  styleUrl: "./foundations.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cu-docs cu-text-body">
  <section>
    <h1 class="cu-text-display">Color</h1>
    <p>Semantic color tokens alias the primitive ramps. Components use the semantic tokens, never a primitive or a raw hex value. The swatches follow the Theme toolbar; each theme's column names the primitive it aliases.</p>
  </section>
  <section>
    <h2 class="cu-text-heading">Semantic colors</h2>
    <div class="cu-docs-scroll" role="region" aria-label="Semantic color tokens" tabindex="0">
      <table>
        <thead><tr>
          @for (label of head; track label) { <th scope="col" class="cu-text-label-strong">{{ label }}</th> }
        </tr></thead>
        <tbody>
          @for (row of rows; track row.name) {
            <tr>
              <th scope="row"><code>{{ row.name }}</code></th>
              <td><span class="cu-docs-swatch" role="img" [attr.aria-label]="row.name + ' in the current theme'" [style.background]="row.swatch"></span></td>
              @for (value of row.values; track $index) { <td><code>{{ value }}</code></td> }
              <td><code>{{ row.cssVar }}</code></td>
              <td class="cu-docs-note cu-text-small">{{ row.use }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </section>
  <section>
    <h2 class="cu-text-heading">Primitives</h2>
    <p>Raw color ramps. Only semantic tokens refer to them; they are hidden from the Figma library.</p>
    @for (ramp of primitives; track ramp.ramp) {
      <div>
        <h3 class="cu-text-body-strong">{{ ramp.ramp }}</h3>
        <ul class="cu-docs-ramp">
          @for (step of ramp.steps; track step.step) {
            <li>
              <span class="cu-docs-swatch" role="img" [attr.aria-label]="step.label" [style.background]="step.swatch"></span>
              <span class="cu-text-label">{{ step.step }}</span>
              <span class="cu-text-caption cu-docs-note">{{ step.hex }}</span>
            </li>
          }
        </ul>
      </div>
    }
  </section>
</div>`,
})
export class ColorPage {
  protected readonly head = ["Token", "Current theme", ...COLOR_MODES, "CSS custom property", "Use"];
  protected readonly rows = COLORS;
  protected readonly primitives = PRIMITIVES;
}

@Component({
  selector: "cu-docs-spacing-and-size",
  styleUrl: "./foundations.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cu-docs cu-text-body">
  <section>
    <h1 class="cu-text-display">Spacing and size</h1>
    <p>Gaps and padding use the spacing scale; fixed widths and heights use the size scale. Heights that should follow density use the Density tokens instead.</p>
  </section>
  @for (table of tables; track table.title) {
    <section>
      <h2 class="cu-text-heading">{{ table.title }}</h2>
      <div class="cu-docs-scroll" role="region" [attr.aria-label]="table.caption" tabindex="0">
        <table>
          <thead><tr>
            @for (label of head; track label) { <th scope="col" class="cu-text-label-strong">{{ label }}</th> }
          </tr></thead>
          <tbody>
            @for (row of table.rows; track row.name) {
              <tr>
                <th scope="row"><code>{{ row.name }}</code></th>
                <td class="cu-text-body-numeric cu-docs-number">{{ row.value }}</td>
                <td>
                  @switch (row.preview) {
                    @case ("box") { <span class="cu-docs-box" [style.border-radius]="row.size"></span> }
                    @case ("line") { <span class="cu-docs-line" [style.height]="row.size"></span> }
                    @default { <span class="cu-docs-bar" [style.width]="row.size"></span> }
                  }
                </td>
                <td><code>{{ row.cssVar }}</code></td>
                <td class="cu-docs-note cu-text-small">{{ row.use }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  }
</div>`,
})
export class SpacingAndSizePage {
  protected readonly head = ["Token", "Value", "Preview", "CSS custom property", "Use"];
  protected readonly tables = [
    { title: "Spacing and radius", caption: "Spacing and radius tokens", rows: scale("spacing") },
    { title: "Size, stroke and elevation", caption: "Size, stroke and elevation tokens", rows: scale("size") },
  ];
}

@Component({
  selector: "cu-docs-density",
  styleUrl: "./foundations.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cu-docs cu-text-body">
  <section>
    <h1 class="cu-text-display">Density</h1>
    <p>Density tokens set the heights and padding of rows and controls. Every value is an alias to the size or spacing scale. {{ defaultMode }} applies by default; each other mode applies inside a container with its class.</p>
  </section>
  <section>
    <h2 class="cu-text-heading">Live sample</h2>
    <p>Sized by the Density tokens. Change Density in the toolbar to see it respond.</p>
    <div class="cu-docs-sample">
      <div class="cu-docs-sample-row">
        <span>List row</span>
        <span class="cu-text-body-numeric">1,250,000.00</span>
      </div>
      <span class="cu-docs-sample-control">Control</span>
    </div>
  </section>
  <section>
    <h2 class="cu-text-heading">Tokens</h2>
    <div class="cu-docs-scroll" role="region" aria-label="Density tokens" tabindex="0">
      <table>
        <thead><tr>
          @for (label of head; track label) { <th scope="col" class="cu-text-label-strong">{{ label }}</th> }
        </tr></thead>
        <tbody>
          @for (row of rows; track row.name) {
            <tr>
              <th scope="row"><code>{{ row.name }}</code></th>
              @for (value of row.values; track $index) { <td><code>{{ value }}</code></td> }
              <td><code>{{ row.cssVar }}</code></td>
              <td class="cu-docs-note cu-text-small">{{ row.use }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </section>
  <section>
    <h2 class="cu-text-heading">Classes</h2>
    <div class="cu-docs-scroll" role="region" aria-label="Density classes" tabindex="0">
      <table>
        <thead><tr>
          <th scope="col" class="cu-text-label-strong">Mode</th>
          <th scope="col" class="cu-text-label-strong">How to apply</th>
        </tr></thead>
        <tbody>
          @for (mode of classes; track mode.mode) {
            <tr>
              <th scope="row">{{ mode.mode }}</th>
              <td>
                @if (mode.className) { <code>.{{ mode.className }}</code> } @else { Nothing to add: it is the default. }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </section>
</div>`,
})
export class DensityPage {
  protected readonly head = ["Token", ...DENSITY_MODES, "CSS custom property", "Use"];
  protected readonly rows = DENSITY;
  protected readonly defaultMode = DEFAULT_DENSITY;
  protected readonly classes = DENSITY_CLASSES;
}

@Component({
  selector: "cu-docs-typography",
  styleUrl: "./foundations.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="cu-docs cu-text-body">
  <section>
    <h1 class="cu-text-display">Typography</h1>
    <p>Text styles are classes. The numeric styles use tabular figures, so digits line up in columns.</p>
  </section>
  <section>
    <h2 class="cu-text-heading">Text styles</h2>
    <div class="cu-docs-scroll" role="region" aria-label="Text styles" tabindex="0">
      <table>
        <thead><tr>
          @for (label of head; track label) { <th scope="col" class="cu-text-label-strong">{{ label }}</th> }
        </tr></thead>
        <tbody>
          @for (style of styles; track style.name) {
            <tr>
              <th scope="row">{{ style.name }}</th>
              <td [class]="style.className">{{ style.specimen }}</td>
              <td class="cu-text-body-numeric">{{ style.size }}</td>
              <td>{{ style.weight }}</td>
              <td><code>.{{ style.className }}</code></td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </section>
</div>`,
})
export class TypographyPage {
  protected readonly head = ["Style", "Specimen", "Size / line height", "Weight", "Class"];
  protected readonly styles = TEXT_STYLES;
}
