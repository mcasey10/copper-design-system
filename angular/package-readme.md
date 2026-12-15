# copper-angular

Copper's components in Angular. Copper is a design system for investment account screens, in two color themes:
design tokens, a Figma library, the same components in Angular (the copper-angular package), and files and an MCP
server for AI tools, from one set of definitions.

It needs Angular 22, version 22.2.5 or later (`@angular/core` and `@angular/common`): the version it was built and
tested with.

## Install

Not on a package registry: each GitHub Release attaches it as one file, `copper-angular-<version>.tgz`. Nothing is
published yet. Download the file into the application's folder, then install it from there:

```bash
npm install ./copper-angular-<version>.tgz
```

Every step, with how to check each one: https://mcasey10.github.io/copper-design-system/install/ (not published
yet).

## The stylesheets

List `fonts.css` and `styles.css` in the application's global styles (`angular.json`), before the application's own
`src/styles.css`:

```json
"styles": ["node_modules/copper-angular/fonts.css", "node_modules/copper-angular/styles.css", "src/styles.css"]
```

- `styles.css` holds the tokens (`--cu-…` custom properties) and the text style classes (`.cu-text-…`).
- `fonts.css` loads Inter, with its font files and their license in `fonts/`.

Each component brings its own CSS.

## A component

Each component is a standalone Angular component: import its class into the component that uses it.

```ts
import { Component } from "@angular/core";
import { Button } from "copper-angular";

@Component({
  selector: "app-sale",
  imports: [Button],
  template: `<cu-button kind="primary" label="Review order" (press)="review()" />`,
})
export class Sale {
  review() {}
}
```

## Theme and density

The application, never a component, sets `data-theme` on the root element and the density class
(`cu-density-compact`) on an ancestor.

- **Theme:** Patina by default. For Reference, set `data-theme="reference"` on the root element.
- **Density:** Default unless an ancestor has the class `cu-density-compact`.

## What's public

Only the exported components, the token custom properties (`--cu-…`) and the text classes (`.cu-text-…`) are
public. A component's own classes and inner elements are not: never select, style or rely on them.

## License

The code is under the MIT License (`LICENSE`). Inter is under the SIL Open Font License 1.1
(`fonts/LICENSE.txt`). All sample data in Copper is fictional.
