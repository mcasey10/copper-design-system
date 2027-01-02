# Changelog

Every release of Copper. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- A touch size, `lg`, for five components: Button, Checkbox, Radio, Segmented control and Amount input. Each is at
  least 48 pixels tall, the same in both densities, and fills the width it is given. Use it on a narrow screen, or
  wherever people touch. Every default is as it was, so a page that uses these components looks the same.
- Checkbox and Radio have a Size property: `md`, the default, is the size they had.
- Radio at `lg` is a card, and a tap anywhere on it chooses the option. It can show a description under its label, and
  content of its own, such as what the choice changes.
- Amount input at `lg` shows its amount at 20 pixels, so that a phone's browser doesn't zoom in on the field.
- A text style, Body-large: 16 pixels, regular, for text read as a paragraph. And contrast pairs for text on a card
  under the pointer.
- Value row, a new component: one label and its value on a line. It can be a line inside a card, a row that is read, a
  row with Change, or a row that opens another screen. A name shows in full, on as many lines as it needs, with its value
  level with the first. Where both don't fit, the value goes under its label.
- Disclosure, a new component: a titled part of a page that opens and closes in place, with a line that says what is
  inside while it is closed. And a contrast pair for words in the accent color on a card.
- Screen header, a new component: the bar at the top of a narrow screen. On one of the product's places it shows the
  product's mark, the screen's title and the messages; on a screen opened from another, a way back, the title and a line
  under it. With larger text the mark stays a square and the count leaves the envelope in view. And a contrast pair for its white focus ring.
- Bottom navigation, a new component: a narrow screen's three to five main places, each an icon and a word, one of them
  current. Where the words don't fit side by side, as with larger text, the places take a second row, and no word is
  broken. With three new icons, for a portfolio, transactions and resources, and a contrast pair for words in the accent
  color under the pointer.
- Account card, a new component: one account in a list on a narrow screen, with its name, balance, number and mix, and a
  badge such as the remaining RMD. The whole card opens the account. The name shows in full, and the balance goes under it
  where both don't fit.
- Dialog has a Placement property: `center`, the default, is the dialog as it was. `bottom` is for a narrow screen: the
  panel fills the width of its bottom edge and slides up, its buttons are at the touch size, one under the other, and the
  page behind it doesn't scroll. A tap outside the panel closes it, except in the warning tone.
- `npm run check:narrow`, in CI: it opens the stories made for narrow screens on pages the size of a phone, and fails on
  sideways scrolling, an accessibility problem, or a touch target under 44 by 44 pixels.
- `npm run check:hover`, in CI: it fails on a hover style that would stay on a control after a tap.

### Changed

- After a tap on a phone, a control no longer keeps its hover color, and no focus ring appears on what a pop-up, a menu or
  a dialog gives focus to. With a mouse or a keyboard nothing changes, and a field being typed in keeps its highlight.
- The guideline for long names, in When room runs out: in a table a long name shortens with an ellipsis, as before; on the
  cards and rows of a narrow screen it shows in full. Figures and masked numbers never shorten, now a rule of its own.

## [0.1.0] - 2026-12-28

### Added

- The token file, `tokens/tokens.json`: primitives; the Color collection with two light themes as its
  modes, Patina (the default) and Reference; the Spacing collection (spacing and radius); the Size
  collection (sizes, strokes and shadow offsets); 21 text styles in Inter; and the contrast rules,
  checked in both themes.
- `foundry.config.json`, the npm scripts and the CI workflow (on Node 24.22.2) that build the token CSS, run the
  token checks with Foundry, build the Figma plugin and run the Angular checks: typecheck, parity, CSS, the
  Storybook build, accessibility, interactions and docs.
- `docs/themes.md`: the Reference theme.
- The plugin (`plugin/`), which builds the library's variables, text styles and three pages (Cover, Read me and
  Foundations) from the token file with Foundry's page builders; the pages' words are in `content/figma.ts`.
- `npm run tokens:dtcg`, which writes `dist/tokens.dtcg.json` (the tokens in the DTCG format), and
  `npm run check:plugin`.
- Patina's own colors: 32 new primitives (the stone, slate, verdigris, petrol and copper ramps, and new steps
  in amber, green, crimson and alpha) and Patina's value for every color role; `docs/themes.md` describes it.
- Four color roles for buttons under the pointer and while pressed: `accent/hover`, `accent/pressed`,
  `surface/hover` and `surface/pressed`, with four new primitives (`verdigris/750`, `verdigris/800`,
  `neutral/850` and `neutral/900`) and their contrast pairs. Reference's hover and pressed colors were chosen
  for Copper, not measured.
- The Density collection, with two modes: Default, on `:root`, and Compact, under the class
  `cu-density-compact`. Its twelve tokens set the heights, side paddings and gaps of buttons, input fields and
  rows, each an alias to a Size or Spacing step. Three new sizes: `size/32` and `size/40` for the compact heights,
  and `size/200` for a page-level input field's width.
- `definitions/`: Button's and Text field's variant properties and component properties
  (`components.ts`), what each takes and reports in code (`contract.ts`), and their documentation
  (`docs.ts`).
- `angular/`: Button (`cu-button`) and Text field (`cu-text-field`) in Angular 22, standalone components with
  signal inputs, their heights, side paddings and gaps from the Density collection; the coded table and the public
  API file; Storybook 11 for Angular with the Theme and Density toolbar, and each component's stories: Default,
  the kinds or states, "All variants" with hover, pressed and focus forced, and play functions for pressing,
  typing, the label and helper, the error, disabled and the Compact density. The token CSS comes from
  `foundry tokens:css`. `foundry.config.json` gains the Angular target, with the density loop for `check:a11y` and
  documentation links to the Figma file (`docsTarget: "figma"`); `definitions/docs.ts` gains `storybookDocsId`.
- Button and Text field in Figma: the plugin builds both from `definitions/` (`plugin/src/components/`), with
  every fill, stroke, padding, gap and radius bound to a variable, and their heights and side paddings (the link
  kind hugs its label) and the field's gaps bound to the Density collection. It also draws two more pages:
  Components, with each component set, three rows of its instances in the other combinations of theme and density,
  and its usage note; and Guidelines, with only Component usage, where each component's documentation link points.
  Foundations gains the Density modes, each with a primary button and a text field at both sizes. Copper's own
  library checks: the link kind's underlined text style, nothing unbound, and the Density bindings.
- Line heights on a 4px grid: each is the nearest multiple of 4 to the line height the prototypes Copper grew out
  of used, and Display is set tight at 1.2. Font sizes are unchanged.
- Two text styles with tabular figures, so digits line up: `Body-numeric` (14/20), for amounts in input fields and
  figures in rows, and `Label-numeric` (12/16), for figures in nested table cells. In CSS each class sets
  `font-variant-numeric: tabular-nums`; Figma's plugin API can't turn the feature on, so each style's description
  says to set it by hand.
- Checkbox (`Controls/Checkbox`): Checked (false / true) × State (default / hover / focus / disabled), with Label and
  Show label; one 16px box in both densities. In Angular (`cu-checkbox`) it is a native checkbox, so a click on the
  box or its label and Space toggle it, with `[(checked)]`; in Figma the plugin builds its 8 variants. Its check mark
  is shared path data, `definitions/glyphs.ts`, drawn by both builds. The Components page's sections can now hold
  more than one component (each with its own preview rows, `Previews/<name>`), and Copper's library checks gain a
  text-style row and a sizes row that also checks what doesn't follow the Density mode. Color descriptions name the
  checkbox where it uses a role, and two contrast rules cover it: a checked box on the surfaces a checkbox sits on, and
  control borders on three more surfaces (inset, selected and warning).
- Amount input (`Input/Amount input`), one field for dollars and shares: Unit (dollars / shares) × Size (md / sm) ×
  State (default / focus / error / error-focus / disabled), with Label, Value, Helper, Show label and Show helper,
  laid out as Text field (its heights, side paddings and gaps from the Density collection; md 200px wide, sm the
  in-row 120 × 28). The value is right-aligned in `Body-numeric` and never truncated. In Angular (`cu-amount-input`)
  what is typed is read as written, a decimal point marking cents (25000 becomes $25,000.00), and shown with 2
  decimals for dollars, 3 for shares, formatted when the field loses focus or on Enter and then reported, with
  `[(value)]` holding the formatted text; in Figma the plugin builds its 20 variants, each showing Value's default,
  $1,250.00, and the Components page's shares previews show 12.500.
- Badge (`Data/Badge`): Tone (warning, the only tone so far) × Icon (warning / clock), with Label and Show icon. A
  pill on `status/warning-solid` with `text/on-warning` text in the Badge style and its icon (shared glyphs: the
  warning sign, the default, or a clock for a holding period), `space/2` above and below and `space/8` at the sides,
  so it is 20px tall in both densities; the label says what it means, so it never relies on color alone. In Angular
  (`cu-badge`) the icon is hidden from assistive technology; in Figma the plugin builds it in a new Data section of
  the Components page.
- Seven row tokens in the Density collection, each an alias in both modes: `row/height` (64 / 48 in Default /
  Compact), `row/padding-x` (12 / 8), `row/padding-top` (12 / 2), `row/padding-bottom` (8 / 2), `row/cell-padding-x`
  (8 / 4), `row/details-height` (32 / 28, a minimum) and `row/details-padding-x` (16 / 12), for a list row's main line
  and its details line. A text style,
  `Body-strong-numeric` (14/20 Bold, tabular figures), for bold figures in rows.
- Fund row (`Data/Fund row`) and Details row (`Data/Details row`), Copper's first composites. Fund row is one fund
  in a fund list: Mode (automated / active / inactive) × Impact status (neutral / toward / away), with ten text
  properties (the fund, its position, the sell amount, the method, the estimated gains and tax, and the impact) and
  Show sell amount input, Show read-only amount (in Figma, one or the other; code has one input; either one under
  the "Sell amount" label, which active rows always show) and Show details row; figures bold in
  `Body-strong-numeric`, right-aligned and never truncated, the fund name truncating, the impact colored toward or
  away from the target with its signed percent and asset class as text; every label pinned to the top of its cell
  and every value centered in a row as tall as the Amount input (`field/height-sm`), so the labels share one line and
  the values, the input's text and the checkbox another; the action centered. Details row is the
  line under it: Expanded (false / true) × State (default / hover / focus / disabled), with Details text, Show
  details text, Show badge and the Lot details slot, and a Lot details trigger with a new chevron glyph. Their
  heights and paddings come from the row tokens. In Angular they are native table parts: `tbody[cu-fund-row]`, one
  row group per fund holding its main row and the Details row placed in its `details` slot, and
  `tr[cu-details-row]`, one cell spanning the table, whose trigger is a native button with `aria-expanded` and
  `aria-controls` (`[(expanded)]`); the Fund row's Amount input and Checkbox are `[(sellAmount)]` and `[(sellAll)]`,
  and the Details row's badge is the application's `cu-badge` in its `badge` slot. The contract's type gains `host`.
  In Figma they nest instances of Checkbox, Amount input, Button, Badge and Details row (the ones a designer sets
  are exposed), and the Lot details are a slot; the Components page's Data section holds all three, and Copper's
  library checks cover both.
- Two row tokens for nested tables in the Density collection, each an alias in both modes: `row/nested-height` (48 /
  40 in Default / Compact) and `row/nested-header-height` (36 / 32), for a lot table's rows, heading and column
  headings. A size, `stroke/accent` (4), for the bar at the start of a warning row or notice. A text style,
  `Label-strong-numeric` (12/16 Semi Bold, tabular figures), for bold figures in nested table cells.
- The lot table, which opens under a fund row: Lot detail header (`Data/Lot detail header`), Lot detail row
  (`Data/Lot detail row`) and Lot details table (`Data/Lot details table`). Lot details table is one holding period's
  lots: Term (long-term / short-term) sets its heading; it holds the Lot detail header and a slot of Lot detail rows.
  Lot detail header is the column headings, figure columns right-aligned, with no sort arrows. Lot detail row is one
  tax lot: Notice (none / hold-period) × Direction (gain / loss), with seven text properties for its figures and date,
  the notice's title and sentence, and Show shares input and Show read-only shares (in Figma, one or the other; code
  has one input): an Amount input in shares and an All checkbox, or the shares a method chose as text. A gain or loss
  carries an arrow (two new glyphs) and its sign as well as its color; hold-period adds the warning surface, a bar
  and a notice line with the clock. Every value is centered in a row as tall as the Amount input. In Angular they are
  native table parts: `table[cu-lot-details-table]` with its heading as the caption, `tr[cu-lot-detail-header]`, and
  `tbody[cu-lot-detail-row]`, one row group per lot whose date is the row header and whose notice line is a second
  row, with `[(sharesToSell)]` and `[(all)]` (checking All fills the field). In Figma the row nests Amount input and
  Checkbox (exposed), the table nests the header, and the Details row's expanded previews hold a long-term and a
  short-term table; the Details row's lot details rule now takes its width in the layout, as in code.
- Lot detail totals (`Data/Lot detail totals`) and Fund table header (`Data/Fund table header`). Lot detail totals is
  the totals of the shares chosen from a fund's lots, under its lot tables in the Details row: Direction (none / gain /
  loss) and six text properties; each total under its lot column, its label over its value, the total shares left
  under their label; a gain or loss carries its arrow and sign as well as its color. Fund table header is the fund
  list's column headings, Fund and Position (the other columns are labeled in their cells), at the Fund row's widths,
  with a line on its top and bottom that the first Fund row shares. In Angular `table[cu-lot-detail-totals]` (caption,
  a row of labels over a row of values) and `tr[cu-fund-table-header]` (two column headers and eight empty cells). In
  Figma the Details row's expanded previews hold the totals after the tables, and the header's previews show it over
  two Fund rows; Copper's library checks cover both.
- Notice (`Feedback/Notice`), a message about the page or the task: Tone (warning / neutral), Title and Body, Show
  title and Show action. Warning (the degraded-mode notice) has the warning surface, a bar at its start and the warning
  sign; neutral (an advisory note) the neutral surface, a border and an information sign (a new `info` glyph). The icon
  sits on the first line and is named by its tone for screen readers; the action, a link Button, is centered on the
  text. The same in both densities. In Angular `cu-notice` with an `action` slot; in Figma a new Feedback section on
  the Components page, the action an exposed Button; Copper's library checks cover it.
- Two row tokens in the Density collection, each an alias in both modes: `row/header-height` (36 / 32 in Default /
  Compact), a list's column headings, and `row/totals-height` (40 / 36), a totals row under a lot table. A color
  role, `status/neutral-icon`, for a neutral notice's information icon, with two contrast rules (text and links
  on `status/neutral-surface`, and the icon) and the focus ring on that surface.
- The Guidelines page is 1536 wide, enough for the Fund row's and the Details row's live previews.
- Storybook loads Inter 3.19 as a web font (`inter-ui` 3.19.3, `angular/src/fonts.css`), the version Figma renders,
  instead of an installed Inter or the system font: text is as wide in Storybook as in the Figma library.
- One sample portfolio for every story, Figma preview and registry example, `definitions/sample.ts`: three accounts,
  seven funds with fictional names and their lots, the prices and the tax rates, all as of one pinned date
  (04/11/2026), from which every figure is computed: lots' gains and the days until a lot turns long-term (the day
  after the anniversary), each sale's gains, tax (netted across terms) and impact, the lot totals. The later screens'
  data too: each account's name, masked number, balance and mix, and the traditional IRA's required minimum
  distribution; three scenarios, three ways to raise the same amount (the system recommendation and two built by
  hand), each with its net taxable gain and tax; the order placed from the recommendation and its outcome (net
  proceeds, the portfolio and the year's realized gains after it, the saving against FIFO, both sales netted); and the
  history. `npm run check:sample-data` (in CI too) recomputes every figure independently and fails if a date, a day
  count, a tax or a total disagrees (a lot sold beyond its shares, a fund labeled MinTax on lots MinTax doesn't choose,
  scenarios of different totals, an order not on the pinned date or whose status disagrees with its steps, a history
  row that isn't the order), or if a sample date or figure is written anywhere else in the sources.
- Figure (Data): one figure colored by its direction, Direction (none / gain / loss / toward / away) × Size (large /
  medium / small) and Value: a gain or loss by its sign, an impact on the mix toward or away from the target
  allocation, always with its sign (and an impact its asset class), never color alone. Nested and exposed in the rows,
  so each figure's value and direction are set on its instance; in Angular `cu-figure`, a gain's direction following
  its sign.
- The Fund row's estimated gains are colored by their sign, and its Impact by direction against the target, each a
  Figure: the row has one variant per Mode (3, from 9: the Impact status axis is the Figure's direction now) and no
  Est short term gains, Est long term gains or Impact text property in Figma; in code they stay inputs, with
  `impactStatus`. A file built before has its toward and away variants and those three properties removed, each
  logged, and its neutral variants renamed in place.
- Summary banner (Data): the sale's totals in one band above the fund list, Account type (taxable / traditional IRA /
  Roth IRA): a taxable account shows the sale total and its share of the portfolio, the tax bracket with a Change
  link, the gains realized this year, the estimated short- and long-term gains, the net tax with a Breakdown trigger
  and the impact on the mix with a Target allocation link; a traditional IRA the ordinary income rate, one gain or
  loss with no tax impact, the ordinary income tax and the early withdrawal penalty with Why?; a Roth IRA its
  tax-free status, without Change. The gains and the impact lines are Figures. Text properties for the other values,
  Show change, Show breakdown and Show why; dashes before an amount. 104 tall, the same in both densities;
  `status/info-surface` with `border/summary` dividers, no new token. In Angular `cu-summary-banner`, a group with a
  description list whose links and triggers are buttons it reports; the columns are `definitions/banner.ts`, which
  both builds read; the sample sales' banners come from `definitions/sample.ts`.
- Text field's value is empty by default in code, as Amount input's: a new field has no value, so it shows its
  placeholder. Value's default in Figma is still "Value".
- The sample's amounts are formatted by hand (`grouped()` in `definitions/sample.ts`), the same in Node, browsers and
  Figma: Figma's plugin sandbox has no Intl, so `toLocaleString` there dropped the commas and the cents ("$15000",
  "$0"). `npm run check:sample-data` now fails on any locale call in code the plugin bundles, and compares `grouped()`
  with Intl over 32,000 values.
- Notice in Figma is 52 tall without a title and 72 with one, in both tones, as in code: its link Button sits on a line
  0 tall inside the Action frame, so it sets no height and keeps its width beside the text, and the neutral border isn't
  counted in the layout (real Figma had made them 56 and 74). The Components page gains a narrow Notice preview, 448
  wide, whose body wraps to three lines.
- The plugin's check of Notice's line accepts the height Figma gives a frame resized to 0 (0.0001: Figma can't make a
  dimension 0), so it no longer fails on a correct notice; any line under 0.01 tall is flat, and the plugin resizes the
  line only when it is 0.01 or taller.
- A color role for a border that keeps its width but isn't drawn, `border/transparent`, with a new primitive,
  `alpha/black-0` (`#00000000`); decorative, so it has no contrast pair. Primary and link Buttons' 1.5px borders use
  it, in Figma and in code. In Figma they were bound to the button's own fill or text color at opacity 0, but Figma
  draws a bound paint in an instance with its variable's color and alpha, not the paint's opacity, so every primary
  and link instance drew a 1.5px outline (the main components didn't). A new library check fails if any Button
  instance, on any page, draws a stroke its main component doesn't.
- Notice's action sits on the first line of text (the title's, or the body's without a title), as its icon does, in
  Figma and in code; it was centered on the text. Its frame is one line tall at the top (`space/2` above and below a
  `size/16` line that the 24px link overflows), so a notice is still 52 or 72 tall. Copper's library check of Notice
  and its Layout story check the new place, the story also in a narrow notice whose body wraps.
- In Storybook, the "All variants" story of each component as wide as a fund list (Fund row, Summary banner, Notice,
  Details row, Lot detail row, Lot details table and Lot detail totals) shows its variants one per row, each headed by
  its values, across the canvas's width, so nothing scrolls sideways (`angular/src/stories/stacked.ts`). Figma's
  variant sets don't change.
- Story names follow one rule: a story showing one value of a setting is named after it, and the story showing the
  definitions' defaults says "(default)" ("Primary (default)", "Automated (default)", "Taxable (default)", "Warning
  (default)"); a boolean's story is named after what it means ("Without title", "Read-only amount"); stories showing
  several values keep their names ("Sizes", "All variants"). Button's Default and Primary stories are one,
  "Primary (default)"; Figure gains "None (default)", the dash. Story ids don't change, except Button's Primary, gone.
- Link (Controls): underlined text that goes to a page or does something, Size (md / sm) × State (default / hover /
  focus) and Label: Body-link or Label-link, in `text/link`, hugging its line, with no stroke and no disabled state;
  its focus ring sits outside it. In Angular `cu-link`: a native link with `href`, a button that reports `press`
  without. A new library check fails if any Link instance, on any page, draws a stroke.
- The Summary banner's Change and Target allocation are Links (sm): Link instances in Figma, keeping the layer name
  "Link" (a file built before has its text layers replaced), and `cu-link` in code, whose focus ring now sits outside
  the link as every control's. The banner is still 104 tall.
- Radio (Controls): one option of a group, Checked (false / true) × State (default / hover / focus / disabled), Label
  and Show label: a 16px circle with a 2px ring; selected, an accent ring with an accent dot. The label is Body-medium.
  In Angular `cu-radio`, a native radio whose `name` puts it in its group, the parent checking the one selected;
  `checkedChange` reports a selection. A library check reads every Radio instance's ring and dot.
- Allocation stacked bar (Data): a mix of stocks, bonds and reserves as one bar, Kind (current / target / after) ×
  Size (md / sm), Show label, Show legend, Show stocks, Show bonds and Show reserves: the row label's words by kind,
  the target lighter, each segment's whole percent on it at md (24 tall), none at sm (12), segments 2px apart showing
  the surface. Neighbouring segments can be below 3:1 by design: the figures carry the meaning. In Figma each kind is
  one fixed picture from the sample's mixes (`allocationPictures()` in `definitions/sample.ts`), its figures written
  in; in Angular `cu-allocation-stacked-bar` draws the widths from the mix it is given, one image named by its row
  label and percentages. `definitions/allocation.ts` holds the segments, the row labels and the 8% label rule for both
  builds. A library check reads every bar instance's widths, colors and labels.
- Tokens: `size/8` (a legend's dots, a radio's dot); the target's colors `chart/equity-target`, `chart/bonds-target`,
  `chart/reserves-target` (each chart color halfway to white) and `chart/label-target`, with six new primitives
  (`verdigris/350`, `copper/300`, `slate/300`, `teal/200`, `gold/250`, `neutral/300`); three contrast rules, "Chart
  labels on the target", "Selected radio" (its accent ring and dot on its fill, at rest and under the pointer) and
  "Disabled controls" (exempt: a disabled control's border, as WCAG 1.4.11 allows).
- The Fund row's documentation says its columns keep their widths in any table, Action taking the rest, and a narrower
  container scrolls. Button's says to use a Link for words in a sentence or a small label line.
- Popover (Overlay, a new Figma section): the surface that pops up from a control, a single component, 320 wide and as
  tall as its content (the slot Content), `surface/raised`, `radius/md`, a `border/subtle` edge and the popover shadow
  (`shadow/popover`, `elevation/popover-y`, `elevation/popover-blur`, bound in the main component; every instance draws
  it in its own theme). Show accent (off by default) draws a 4px `accent/beacon` bar across its top. In Angular
  `cu-popover`, the surface with its content projected; the component that opens it makes it a native pop-up. A library
  check reads every Popover instance, nested ones included: its surface, edge, shadow bindings and accent.
- Coach mark (Feedback): a beacon beside a control that opens a tip about it, Expanded (false / true) × State (default /
  hover / focus): a 12px `accent/beacon` dot in a 24px target, which tints under the pointer; open, a Popover with its
  accent below the beacon, right edges aligned, outside the beacon's box, holding the tip's words and Got it (a primary
  sm Button across its width). In Figma the words are a text layer in the tip's slot, edited on the instance (Figma
  can't point a property at a slot's content). In Angular `cu-coach-mark`: the beacon is a button with `aria-expanded`,
  named by `label`; `tip` sets the words; `[(expanded)]`; Got it, Escape or a click outside closes the tip, focus
  returning to the beacon after Got it or Escape; the tip is placed with CSS anchor positioning. No pulse yet: Copper
  has no time token. A library check reads every Coach mark instance: the beacon, and the tip exactly when expanded.
- Button's inner button grows with its host, so a parent can make it full width; a Button that hugs its label is
  unchanged.
- The "Beacon" contrast rule gains `surface/hover`, `status/info-surface` and `surface/subtle`. Token descriptions name
  the new uses (`accent/beacon`, `border/subtle`, `size/12`, `size/24`, `stroke/accent`). `definitions/tips.ts` holds
  the coach marks' words that the previews and stories show.
- Segmented control (Controls): two options side by side in a pill, Size (md / sm) × Selected (first / second) × State
  (default / hover / focus). md is the mode toggle: 32-tall segments in a 1.5px `border/strong` border, with the
  automated (a lightning bolt) and manual (a pencil) icons `space/6` from their labels; sm a setting's toggle, such as the
  optimization priority: 28-tall segments in a 1px border, no icons. The selected segment is `accent/default` with
  `text/on-solid`; the focus ring goes round the whole control. The same in both densities. In Angular
  `cu-segmented-control`, a radio group of native radios: `[(selected)]`, `label1`, `label2`, `showIcons`, and `label`
  for the group's name. A library check reads every instance.
- Kebab menu (Controls): a three-dot button that opens a short menu of actions, Expanded (false / true) × State. Open,
  a Popover 160 wide (its width bound to the new `size/160`) below the button, right edges aligned; its items are text
  layers in the menu's slot, edited on the instance. In Angular `cu-kebab-menu`, the menu button pattern: `items`,
  `label`, `[(expanded)]`, `select` (the chosen item's index), arrow keys, Home, End, Escape and Tab. A library check
  reads every instance, its menu's width and items included.
- Expandable detail (Data): a label with a chevron that opens a short detail below it, Expanded × State. Open, a Popover
  8 below the trigger's 16-tall line, left edges aligned; its content is the Popover's slot, edited on the instance. In
  Angular `cu-expandable-detail`, a disclosure: `label`, `[(expanded)]`, the content projected. The Summary banner's
  Breakdown and Why? are now Expandable details: in Angular the banner takes what they open in its `breakdown` and
  `why` slots, and no longer reports `breakdown` or `why`.
- Badge's neutral, info and success tones, on solid fills with `text/on-solid` (new `status/neutral-solid`,
  `status/info-solid`, `status/success-solid` and the contrast rule "Badge text, solid tones"), and two more icons, info
  and check: Tone × Icon, 16 variants (the two warning variants keep their names).
- Notice's success tone, which replaces the success banner: `status/info-surface`, a 1px `status/success-border` edge and
  a new success icon (a check in a ring) in `status/success-icon`. The token descriptions say "success notice".
- Pop-ups open one at a time: opening a coach mark's tip, a kebab menu or an expandable detail from its trigger, by mouse
  or keyboard, closes any other. Four new glyphs (`kebab`, `automated`, `manual`, `success`); `definitions/words.ts`
  holds the previews' and stories' words, every figure from `definitions/sample.ts`.
- Scenario card (Data): one scenario of a sale, Mode (automated / manual), Name, Account name, Account number and the
  slot Funds. Its heading holds the name over the account (its name, then its masked number: with too little room only
  the name truncates, in Figma as in Angular), and beside them, centered on the two lines, a Badge
  (automated: "System recommendation · Tax-first" or Balance-first, info; manual: "Custom", neutral; no icon) and a Kebab
  menu with Duplicate and Delete; then the funds sold, a row each (the symbol, a Link as the Fund row's, over the name,
  which truncates; the amount and the tax bold; the method; the gains in whole dollars, colored by sign); the tax summary
  (the net taxable gain and the total tax bold, each after a rule, state tax muted, and last Breakdown under the total as
  on the Summary banner); the asset mix impact, three Allocation stacked bars over a table of the shares and the gap to the target, each
  heading after the legend's dot; the narrative in a neutral Notice; Edit scenario and Review order. Its rows' heights
  follow the Density mode, so it is shorter in Compact. In Figma 448 wide (`size/448`), every variant showing the system
  recommendation's figures, the rows layers in the Funds slot; in Angular `cu-scenario-card`, an article that fills the
  width it's given down to 448, taking `accountName`, `accountNumber`, `funds`, `summary`, `mix`, `narrative` and `priority` (a choice, on the
  Docs page only when Mode is automated), placing what Breakdown opens from its `breakdown` slot, and reporting
  `duplicate`, `remove`, `edit`, `reviewOrder` and `fundPress`. `definitions/scenario.ts` holds its words and lines for
  both builds; `scenarioCard()` in `definitions/sample.ts` gives each sample scenario's inputs (the system recommendation
  is tax-first, and its narrative is computed from its figures), which `check:sample-data` recomputes, with the card's
  account and its Account name and Account number defaults. `breakdownLines()` takes a sale's figures (a term's gains only when it has any). A
  library check reads the card's parts, its nested instances and its slot's rows.
- Expandable detail: with no room on the right, its panel opens to the trigger's left, right edges aligned (Angular), as
  for the Scenario card's Breakdown in the right-hand card; with room, it is where it was.
- The breakdown (`breakdownLines()`, what the Summary banner's and each Scenario card's Breakdown open) ends with
  "Effective rate (for reference)" and the sale's rate, muted in the stories; the Scenario card has no Effective rate
  line of its own.
- Fund row: the symbol is a Link (md), as in the Scenario card, so a fund looks the same everywhere. In Angular a
  `cu-link` that reports `fundPress` with the symbol (the Scenario card reports the same event); in Figma the Symbol text,
  still the Symbol property's, is drawn as Link md (Body-link, text/link). Its column widths are unchanged.
- Dialog (Overlay): a panel over the page that asks for a decision, Size (sm 520 / md 560 / lg 800) × Tone (default /
  warning), Title, Show close, Show secondary button and the slot Content. Its title (wrapping, never shortened) beside a
  close button (a new glyph, `close`: an ×, the 24px round area under the pointer and on focus, as the kebab menu's
  button); its content; then the main action and the secondary one, both sm Buttons on the left. space/24 inside,
  space/16 under the title, space/24 above the buttons; no lines, no edge, no shadow. Warning adds the warning sign before
  the title and a `stroke/accent` stripe in `status/warning-accent` down the left edge; its main button stays primary and
  names the action. Only its Buttons follow the Density mode. In Figma the panel only, its Buttons exposed (Apply,
  Cancel), after the Popover; in Angular `cu-dialog`, a native dialog opened with `showModal()` over the scrim
  (`surface/scrim`, its backdrop) by `open` (with `openChange`, one model), named by its title; Escape, the close button
  and the secondary button close it; focus moves in (the first field, else the main button; Cancel in the warning tone,
  an alertdialog) and goes back on closing; it takes `primaryLabel`, `secondaryLabel` and `primaryDisabled` and reports
  `primary`, leaving the dialog open. Too tall for the window, its content scrolls between the title and the buttons.
  The Warning icon contrast rule gains `surface/raised`. A library check reads the variants, their nested Buttons, the
  slot and the warning bar, and every instance.
- Processing timeline (Data): what happens to an order after it's placed, Progress (1 to 4 steps done), no properties.
  Four steps side by side (`processingSteps()` in definitions/words.ts: submitted, executed at the day's price, settled,
  lot records updated, the settlement time and tax year the sample's), each a 24px mark over its title (Body-strong,
  text/primary) and a line (Label, text/muted), a thin `border/default` line joining the marks: done, the
  `status/success-solid` fill with a white check; not yet, a `border/default` ring with the step's number. It fills the
  width it's given (800 in Figma, not a token), the same in both densities. In Angular `cu-processing-timeline`, an
  ordered list: each step's state in words for screen readers, the first step not done `aria-current="step"`; it takes
  `taxYear`; narrower than 480 (four of `size/120`), the steps stack, one per line. A new contrast rule, Step marks
  (`status/success-solid` on `surface/raised`, 3:1 for shapes). A library check reads the variants and every instance's
  marks.
- Summary card (Data): a card with a header band over its content, Tone (neutral / success), Title, Detail, Show detail,
  Message, Show message (both off) and the slot Content. `surface/raised`, `radius/md`, a `border/default` edge; the band
  at least `row/nested-height` tall, `surface/subtle` over `border/subtle`, or in the success tone `status/info-surface`
  over `status/success-border` with the success sign before the message. It fills the width it's given (560 in Figma,
  not a token). In Angular `cu-summary-card`, an article named by its heading (`headingLevel` 2 to 4), as the Scenario
  card (not a landmark); given too little room, the detail moves under the title. A library check reads the variants,
  the slot and every instance.
- Order fund row (Data): one row of an order's fund table, the same on Review order, Order submitted and each
  transaction history entry. Kind (header / row / total), Symbol, Fund name, Method, Amount, Est tax and Show est tax
  (on). The headings Fund, Method, Amount, Gain/loss, Est. tax (Label-strong on `surface/subtle` between `border/default`
  rules); a row's symbol a Link (md) over its name (Caption, muted, truncating), the method muted, the amount bold, the
  gain or loss a Figure colored by its sign (exposed in Figma), the estimated tax; the total's "Total" and amount on
  `surface/muted`. Method 120, Amount 128, Gain/loss 168, Est. tax 112, Fund the rest; the heights `row/header-height`,
  `row/nested-height` and `row/totals-height`. In Angular `tr[cu-order-fund-row]`, a real table row (headings th
  `scope="col"`, the fund the row's heading), reporting `fundPress`. A library check reads the variants and every
  instance's Figure.
- Order entry (Data): one order in the transaction history, a single component: its date (Body-strong) over its order
  number, its status (a Badge, exposed in Figma: Executed), the slot Funds (Order fund rows: the header, then one per
  fund), a totals line (Total sold and Net taxable gain, then Est. net tax and the effective rate at the right, over a
  `border/default` rule, at least `row/totals-height` tall) and where the proceeds settle. Date, Order number, Total sold,
  Net taxable gain, Est net tax, Effective rate and Settlement. It fills the width it's given (800 in Figma, not a
  token). In Angular `cu-order-entry`, an article named by its date (a heading, `headingLevel` 2 to 4, 3 by default) and
  its order number, the status in its `status` slot, the rows in its own table, the totals a description list; in a
  container narrower than its table (688) the funds scroll sideways, and narrower than 480 the tax's pair wraps to the
  left. A library check reads the component, its slot's rows and every instance.
- Words follow the sale's state: "order" from Review order through Order submitted, "transaction" in the transaction
  history (it lists recorded transactions, each an executed sell order). The reference is the order number everywhere:
  the sample's is ORD-000123 (was TXN-000123; `check:sample-data` wants ORD- and six digits), and the success notice
  says "Order number ORD-000123" (was "Confirmation # TXN-000123"). The order screens' status stays Processing; the
  history's is Executed (success, the check; was Completed), since an order executes at once while settlement is still
  1–2 business days away. The sample history is entries (`historyValues().entries`: the date, the order number, the
  status, the fund rows, the totals), and words.ts gains `orderEntries()`.
- The cost basis method is labeled "Method" where a column is narrow: the Scenario card's column heading (was "Basis"),
  as the Order fund row's. The Fund row has room and keeps "Cost basis method". The Scenario card's method column is
  48 wide in Figma (was 40): "METHOD" is 47.8 wide in its heading style, and "Spec ID" 43.8 in its value's.
- Account group (Data): one account in a list of accounts, a band over its funds. Selected × Expanded × Read only ×
  State (default / hover / focus), 24 variants; Account name, Account number, Allocation, Balance, Show badge (off),
  Show chevron (on) and the slot Funds. The band, `row/height` tall with `row/details-padding-x` at its sides, on
  `surface/subtle`: a Radio, the name (Body-strong), the masked number (Label, `text/muted-on-tint`), an optional Badge
  (exposed in Figma: the traditional IRA's remaining RMD, warning with the clock), then the mix and the balance and a
  chevron in a 24px round area, turned over when open. Selecting an account (its radio, or a click anywhere on its band
  but the chevron) opens it and closes the one selected before; the chevron only opens and closes. Hover tints the
  radio's circle; the chevron's area takes `surface/pressed` (in Patina `surface/hover` is the band's own color). Read
  only (the lot page): the same look, the radio a picture, the chevron still working. Funds, shown when open, holds a
  Fund table header and Fund rows; a `border/subtle` edge, square corners. 1375 wide in Figma (not a token). In Angular
  `cu-account-group`: a native radio named by the account and "ending in" its number's digits, described by the badge,
  the mix and the balance (the parent names the radiogroup, gives the accounts one name, and marks the group
  `aria-readonly` on the lot page); `[(selected)]` and `[(expanded)]`; the chevron a button named "Funds in" and the
  account; the funds in the group's own table; read only, a picture with role radio; narrower than 640 the badge and the
  mix move to a second line and the funds scroll sideways; in a stack each group moves up by its edge. The Selected
  radio contrast rule gains `surface/subtle`; `surface/pressed`, `row/height` and `row/details-padding-x` describe their
  new use. A library check reads the variants, the slot and every instance.
- The Account group's radio is drawn in the group (its hover follows the whole band, and read only needs a picture),
  so a story test, "Radio look", holds it to the Radio side by side, in both themes and both densities: the circle's
  size, its ring, its fill, the dot, unchecked and checked, at rest, under the pointer and focused, and the read-only
  picture against the Radio at rest. A change to the Radio the band doesn't follow fails it.
- The shell, a new Navigation section, six components, the same in both densities; the library's words are
  placeholders. Page title (a single component): the page's one heading (Display) and, with Show mode toggle, the mode
  toggle (a Segmented control, md, Automated and Manual) and its Coach mark's beacon at the right (Show coach mark);
  in Angular `cu-page-title`, an h1 and `[(mode)]`; narrow, the toggle wraps under the title. Header link (Icon × State,
  18 variants; Label): a global feature, a 24px thin-line icon over its label; under the pointer the label is
  underlined; in Angular `cu-header-link`, a link. Top item (Current × Expanded × State, 12 variants; Label, Show
  chevron): a top-row item, a link or a button that opens a menu of links (a Popover 200 wide, `size/200`, left edges
  aligned); current, bold words and a 2px `text/primary` line; under the pointer and while open the line shows; in an
  open menu the link under the pointer is underlined, never tinted; in Angular `cu-top-item`, a link or a disclosure
  (a button and a list of links, not an application menu), `[(expanded)]`, Escape, a click outside or Tab past the last
  link closing it, one pop-up at a time. App header (a single component; Letter, Product name, Show features, Show top
  items, Show item 5, Show item 6): row 1, 64 tall, the mark (a letter in a 36 tile, `accent/default` with
  `text/on-solid`), a divider, the product's name (Small, `text/muted`) and six Header links; a `border/subtle` line;
  row 2, 40 tall, the Top items; the header's shadow (`shadow/header`, `elevation/header-blur`, no offset); in Angular
  `cu-app-header`, a header whose mark and name link to the first screen when given its address, the features and the
  top items as lists; narrower than 900 the features' labels hide (they still name their links), narrower than 560 the
  name hides, and the top items scroll sideways. Section tab (Selected × State, 6 variants; Label): a link to a
  section; selected, bold words and a 2px `accent/default` line; under the pointer a 2px `text/primary` line; in
  Angular `cu-section-tab`, the selected one `aria-current="page"`. Section tabs (a single component; Show tab 3 to
  Show tab 8): a bar of up to eight Section tabs, 48 tall over a `border/default` line; in Angular `cu-section-tabs`, a
  navigation list of links, not a tab list; narrow, it scrolls sideways with the selected tab in view. The header and the
  bar are 1375 wide in Figma (not a token), the title row too. Six header icons, original thin-line shapes on a 24 grid
  (`HEADER_ICONS` in `definitions/glyphs.ts`), drawn at 24 in both builds. Library checks rows 29 to 34 read every
  variant and the instances; the Popover check knows a top item's menu (`size/200`). No new token or contrast rule:
  `size/24`, `size/36`, `size/40`, `size/64`, `size/200`, `stroke/2`, `space/20`, `border/default`, `border/subtle` and
  `text/muted` describe their new uses.
- On Foundry 0.1.0-pre.10, the Figma library is organized by category: a page each for Controls, Input, Data,
  Feedback, Overlay and Navigation, in place of the one Components page (moved, never recreated: every component keeps
  its id, its key and its instances' links, and the old page goes once empty). Each component has its own section: the
  set, a header card (category, status, built from, variants, summary, use and don't use, the guidance link), an
  examples row of named instances in Patina at the Default density and, for the pilot's four (Fund row, Summary
  banner, Scenario card, Account group), an annotation block (numbered markers on an example, key settings,
  accessibility, wording, a do and a don't), from a new `annotations` field in `definitions/docs.ts`. Status words:
  Ready, New, Deprecated; the four are Ready. The preview rows in the other three combinations of theme and density
  moved to a Test page (instances only). A Patterns page draws three compositions from `definitions/guidelines.ts`:
  Fund list, Order review table and App shell. Every published variable gets its CSS custom property as its Web code
  syntax, and the build's console and notification name the file.
- Four container widths in the Size collection, `container/480`, `container/560`, `container/640` and `container/900`,
  so `check:css` reads every `@container` condition against them; each condition's comment names its token.
- On Foundry 0.1.0-pre.11, the component pages take its new layouts. Each component sits in a Figma section of its
  own (its set moved in, never recreated), and the page's frame holds its heading ("Data — Contents"), its intro and
  a contents list linking to each section. A component's guidance is four cards, Description, Definition, Usage
  guidance and In code, on `surface/raised` (the new `card` role). The Fund row's and Summary banner's sets stack in
  one column; every set is labeled with its variant values, columns above and rows to the left. The annotation block
  sets its key settings, accessibility and wording in a column of their own, and the Scenario card's gains six side
  markers down its example's left side. The page list is grouped, with dividers and two label pages, ❖ COMPONENTS
  and ❖ GUIDANCE.
- The cover's title block is 800 wide with the tagline wrapped at it, and a scaled copy of the Scenario card sits at
  its right with three callouts: Fund detail rows, Tax summary and Asset mix bar graphs (`COVER_CALLOUTS` in
  `content/figma.ts`).
- Each component's documentation entry gains `definition` (the Definition card: a note for a variant value or a
  property, a line under the variants, its parts, behavior and layout) and `code` (the In code card). Every sentence of
  its `details` is in them, most word for word; `details` stays for the Storybook Docs pages. `check:docs` checks all 36
  definitions.
- The Guidelines page holds the rules that hold across every component (`GUIDELINES` in `definitions/guidelines.ts`:
  Color and meaning, Figures, Words, When room runs out), 800 wide to fit its text; each component's own guidance is in
  its section (`figma.guidance: "sections"`). Each category page has a two-sentence intro, and the Read me's rows say
  what the pages now hold.
- `definitions/addresses.ts`, the one module for every public address: the website and its pages, the repository,
  the Release downloads, and Foundry's and Sterling's websites. Nothing is deployed yet. `npm run check:urls` fails if
  a source file writes an address itself or a document links a page the module doesn't name.
- On Foundry 0.1.0-pre.12, the files for AI tools: `ai/` (index.json, components.json with each component's Angular
  block, tokens.dtcg.json and guidelines.json), written by `npm run export:ai` from the definitions and
  `content/ai.ts`, and checked by `npm run check:ai`. Each Guidelines section gains a summary and a short name for
  each rule, for the export. The MCP server, `copper` (`mcp/`, released as `copper-mcp.js`), built from them by
  `npm run mcp:build` with its words in `content/mcp.ts`, and tested by `npm run mcp:test` with `mcp/test/fixture.json`.
  The server's instructions, the llms.txt words in index.json and `mcp/README.md` say that only the exported components, the token custom properties and
  the text classes are public, and that the application, never a component, sets `data-theme` and the density class.
- The Angular package, copper-angular: `npm run package` (`foundry package`) builds the components with ng-packagr
  from `angular-package.ts` at the repository's root, from one set of definitions, and packs
  `angular/package/copper-angular-<version>.tgz` with the token CSS and text classes (`styles.css`), Inter
  (`fonts.css` and its files), its README (`angular/package-readme.md`) and the MIT license. Its peer dependencies
  are `@angular/core` and `@angular/common` ^22.2.5. CI runs it after the Angular checks.
- Storybook opens with an introduction (`angular/src/introduction.mdx`): what Copper is, what Storybook holds, the
  toolbar, and where else to go, with links to them.
- The website, built by `npm run site` into `site/` (not committed) in Foundry's page shell, in both themes: Home
  (what Copper is, its components counted from the definitions, and where to go by reader), Install
  (`install/`), AI tools (`ai-tools/`: the MCP server's setup with a first prompt, the files for AI tools, and what a
  tool keeps to), the token reference (`tokens/`), Storybook (`storybook/`), a copy of `ai/` and `llms.txt`. The pages
  are in `content/site/`; the setup instructions in `definitions/setup.ts`, from the package's and the MCP server's
  READMEs. A strip above every page links Foundry's and Sterling's sites, with Copper marked. `npm run check:site`
  checks every page in both themes, as loaded and without JavaScript, at phone width, with its links; CI runs both.
- How Copper is built (`how-its-built/`), an article page: Copper's sources and what is built from them, with counts
  read from the token file, the definitions, the coded table and `ai/` when the site builds; the build that makes
  Copper and a product team building a screen with it, with Foundry underneath; and the Fund row in each file it passes through, eight excerpts read from the real files by
  selector, which `npm run check:excerpts` checks (in CI too). The method is linked on Foundry's site.
- `npm run check:counts` (`scripts/check-counts.ts`, in CI after the site): the figure of sources on How Copper is
  built counts the same components as the README's line that `check:readme` keeps, and so does the built page.
- The start of Vantage, an example product whose screens an AI tool will build from what Copper publishes. Its tax
  engine (`angular/src/examples/vantage/engine/`), brought from an earlier project of the maintainer's under fictional
  names, with everything that project worked out on its screens: a sale built by hand, the order, the portfolio after it,
  the target mix, the sample scenarios and the sentences. It corrects five things the project had wrong, each with a
  test: an IRA's sale no longer changes the year's realized gains; a sale by average cost takes shares from every lot; what
  waiting for a lot saves is rounded once; the saving against selling the oldest lots first nets gains and losses on both
  sides; and a scenario's sentence says rightly whether the mix ends closer to its target. Its 143 tests run with
  `npm run test:engine`. Its sample data
  (`data/vantage-2026-04.json`), written from `definitions/sample.ts` by `npm run export:vantage-data` and checked by
  `npm run check:vantage-data`. `npm run check:examples`: an example uses only copper-angular, Angular and its own
  files. CI runs all three. The kit the AI tool is given (`demo/`, `npm run demo:kit`): an empty Angular app, the
  package, the MCP server, the engine, the data, the request (`angular/src/examples/vantage/request.md`) and the design
  pictures, which stay outside the repository.
- Vantage's screens (`angular/src/examples/vantage/app/` and `styles.css`): the draft an AI tool built from that kit, as
  it delivered it, in one commit. One import path is changed. `npm run export:vantage-data` writes the sample data
  beside the screens too, so the example uses only its own files. In Storybook, Examples › Vantage is the whole app in one
  story, in both themes and both densities.
- What the first review of Vantage changed, each in a commit of its own, with a test where the behavior changes: Demo
  settings says which date the demo is set on; the focus goes back to the amount after Recalculate; Breakdown's net
  taxable gain is its figure alone; a fund's sentence leaves out the whole sale's tax; the Sell & Rebalance tab and menu
  item lead back from "Not in this example" without losing the sale; Switch to Automated mode? has its three answers in
  one row; Wait & save shows only when the sale takes shares from a lot worth waiting for, with what waiting saves on those
  shares (`savingByWaiting` in the engine), and the fund's badge shows with its lots closed too; and the sell amount's focus ring is whole in Compact.
- A story for each of Vantage's screens, dialogs and states (Storybook › Examples › Vantage: App, Screens, Dialogs), 50 of
  them, each opening directly on it, so `check:a11y` reads every one in both themes and both densities. They found one
  fault, fixed: Scenario Analysis's cards had no heading between theirs and the page's. The stories keep what the app keeps
  in a storage of their own, never in the browser.
- The website's Live example (`example/`, under Build with AI): Vantage, the whole app from Storybook, under a bar that says
  its accounts, funds and figures are fictional and no order is placed. The page's theme switch changes the app in place: the
  sale in progress, and a density chosen in Demo settings, stay. Start here links to it, and so does the product
  screen's box in How Copper is built's Build 2, which is done now.
- The website's Watch it build (`demo/`, under Build with AI): the session in which an AI tool built Vantage, replayed step by
  step from `docs/demo/session.json`: the request, every call to the copper MCP server with its answer shortened, the draft
  as delivered, and what the review changed, a commit each, with whose each finding was. Start here and How Copper is built
  link to it. `npm run demo:extract` writes the record from the session's transcript, which isn't in the repository, and
  `npm run check:demo-session` checks it, in CI too.
- Overlay/Dialog takes a third button: in code the slot `actions`, between the main button and the secondary one, with a
  new story, Third button; in Figma an exposed secondary Button, Third (labeled Discard), in the same place, shown by a new
  boolean, Show third button, off by default, so every dialog drawn before keeps its two buttons. The Components page
  shows an sm dialog with its third button beside the two it showed.
- Data/Scenario card takes its name's heading level in code: `headingLevel`, 2 to 4, as the Summary card and the Order entry
  do, its section titles always one level under it. The default is 3, as before. Three new stories, one for each level.
  Nothing changes in Figma. Vantage's Scenario Analysis sets its cards' names to level 2, right under the page's title, so
  the heading for screen readers over them is gone.
- `npm run check:live-example`, in CI after `check:site`: on the built site, a sale in progress and the density chosen in
  Demo settings stay in the Live example when the page switches between Patina and Reference. It fails if the page's theme
  script is gone, or opens the app again.
- CI runs `check:a11y` in four parts side by side, each on its own part of the stories (`scripts/a11y-parts.mjs`), then
  fails unless the parts together ran every story once, in every theme and density. It took about 20 minutes of one job.
- `npm run typecheck` (`foundry typecheck`): the content modules against Foundry's formats, in CI too. The Up close pages
  read the themes' names from the config through its own types, without a cast the check rejected.
- The release config: this heading holds the release-date placeholder until the date is set, and so do `ai/`, llms.txt
  and the MCP server, which copy it; `npm run check:release-date` fails while any of them does, and CI runs it on a
  release tag, or on a run started by hand with its `release_date` option, to check the release commit before its tag.
  `check:tokens` also checks that `angular/`, `plugin/` and `mcp/` have the version `package.json` has.
- CI uses its token for Foundry only while the secret is set: once Foundry is public and the secret is deleted, the step
  leaves git as it is. The README says how npm reaches a public Foundry.
- Documentation links point to each component's Docs page in the published Storybook (`docsTarget: "storybook"` in
  foundry.config.json, `DOCS_TARGET` in `definitions/docs.ts`), where they pointed to its entry in the Figma file.
- The website's menu ends its Copper group with GitHub, the repository.
- Start here's labels follow Sterling's: the Figma library is "Duplicate", from Figma Community, and the MCP server
  "Download and register once".
- Start here's link-preview picture (`docs/images/preview.png`, 1200 × 630, copied into the site beside the page), composed
  like the Figma library's cover: its words, and a Scenario card from the site's own Storybook with the cover's three
  callouts. Start here names it in its Open Graph tags, with a text alternative. It holds no version, since link previews
  are cached.
- The website's publishing, `.github/workflows/pages.yml`: the site built in CI, `check:paths` on it and its Storybook,
  and the release date checked; it is published to GitHub Pages only from a release tag. On pull requests and pushes to
  main the site is built and scanned, and nothing is published.

### Changed

- On Foundry 0.1.0-pre.14, the website's text fills its column, as its tables and drawings do, and the drawings scale with it
  (Copper's own 920px limit is gone). On the four pages up close, short sections sit side by side in a window 900px wide or
  more; the Fund row's and the Summary banner's notes are a section under the story; and the Fund row's eight files open
  their excerpts on the page itself, in a pop-up or all together under one line. The Live example's theme switch is
  Foundry's script now, which changes the app in place as Copper's did.
- On Foundry 0.1.0, installed from its tag, `v0.1.0`: How Copper is built's Build 1 says that at release the other
  builds go out from the tag, where it said from what's on main. Nothing else Copper builds changes.
- Data/Fund row's sell amount, focused: the focus ring sits inside the field's edge, in both densities. Outside it, the ring
  covered the bottom of the Sell amount label, and in Compact it reached into the row below. A new story, Sell amount,
  focused, checks both. An Amount input anywhere else is as it was, and nothing changes in Figma.
- Data/Fund row's fund name truncates in an application's plain table too (laid out automatically), so a long name
  never widens the Fund column; the Column widths story checks the fund list in such a table.

- Examples and preview instances are reset (`removeOverrides()`, Foundry's `resetInstance`) before their properties
  are written, so a rebuild leaves each one exactly as the plugin writes it.
- A component set whose slots are made once it exists (Account group, Dialog, Lot details table, Details row, Summary
  card, Scenario card) is laid out again when any were made (Foundry's `relayoutVariants`), so a first build leaves no
  variant over the row below it.
- The library checks read each instance's main component from the node they walk (`getMainComponentAsync()`), never
  through an id gathered elsewhere, so the Account group's every-fund-mode check passes on a first build. The
  page walk before the checks (`f65909c`) is dropped: nothing was unread, the ids differed by route.
- The stacked "All variants" stories use Foundry's `stackedGrid` (the same rows); `angular/src/stories/stacked.ts` is
  removed.
- The instances a preview row adds after its own (the fund list, the open tip, menus and detail, the order tables) are
  reset before they're written too, so a rebuild clears any override left on them.
- The library checks that read instances skip the cover's copy of the Scenario card, as they skip a "Don't"
  example: the copy is scaled, so its sizes aren't the library's.
- Amount input gains a third Unit, `percent`: 30 variants (from 20). What is typed is read as written and shown as a
  whole percent with "%" after it, right-aligned like the other units (25 becomes 25%, 33.5 becomes 34%), formatted
  when the field loses focus or on Enter. Every unit now also reports each change as it is typed (`valueInput`, as the
  field would hold it if left then), so a total can follow the typing; `value` and `valueChange` are unchanged. A
  negative number is still left as typed, in every unit, for the application to mark. Two new stories, Percent and
  Percent typing; the Components page in Figma gains a percent preview (55%).
- Data/Fund row and Data/Lot detail row pass their Amount input's keystroke event on: `sellAmountInput` beside
  `sellAmountChange`, and `sharesToSellInput` beside `sharesToSellChange`, each the amount as the field would hold it
  if left then, so the row's figures can follow the typing. Checking All on a Lot detail row still reports only
  `sharesToSellChange`. Two new stories, Amount as it is typed and Shares as they are typed. Nothing changes in Figma.
