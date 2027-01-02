// Copper's rows of the library checks ("Build library"; @mcasey10/foundry/plugin/library/checks.ts runs them after
// every page is drawn). Each failure is a line in the run report, and the notification says "library checks: N FAILED".
//   1. Button's link kind uses Body-link and is underlined in every state; the other kinds use Body-strong. (Foundry's
//      link-text rows check one layer in every variant, so they can't hold a rule that depends on the kind.)
//   2. Each newer component's text layers use their text styles: Checkbox's label is Label (Body at lg); Amount input's label is
//      Label (Body-strong at lg), its value Body-numeric (tabular figures; Title at lg), its helper Label, or Label-strong in an error; Badge's label is
//      Badge. Figure: its value in its Size's style (large Heading, medium Body-strong-numeric, small Label-strong).
//      Details row: the details text Small-italic, the trigger's label Label. Fund row: the fund name Label, the
//      symbol Body-link (drawn as Link md; its color in row 9), the method Body-strong, eyebrow labels and the shares Eyebrow, the sell amount and the tax
//      Body-strong-numeric (only the cells each mode shows). Lot detail header: every heading Label-strong. Lot detail
//      row: the read-only shares Body-strong-numeric, the figures Label-numeric, the gain or loss Label-strong-numeric,
//      the date Label; in hold-period rows the notice's title Body-strong and its sentence Label. Lot details table: the
//      heading Small-strong. Lot detail totals: the heading Small-strong, the labels Caption, the figures
//      Label-strong-numeric, the price Label-numeric. Fund table header: Fund and Position Label-strong. Notice: the title
//      Body-strong and the body Small. A composite's layers are named by path, so a layer inside a nested instance is never
//      mistaken for the component's own.
//   3. In every component set, every fill, stroke, stroke width, padding, gap and corner radius is bound to a variable.
//      With nothing raw, both themes and both densities resolve everywhere. A side with no stroke (width 0, such as
//      the sides of a row's bottom divider) has nothing to bind.
//   4. Sizes: heights, side paddings and the field's gaps are bound to Density variables, not straight to Size or
//      Spacing, so both densities resolve: Button's primary and secondary kinds (the link kind hugs its label; lg, the touch
//      size, is bound to size/48 and no Density variable), and every
//      Text field and Amount input (its lg, the touch size: size/320 wide, its field size/48 tall at least, space/12 at the
//      sides). A component that is the same in both densities is bound to its Size and Spacing steps and to no
//      Density variable (Checkbox, Badge, Figure): Checkbox's box is size/16 (size/24 at lg, in a target size/48); Badge's padding is space/2 above and below and space/8 at the sides,
//      its gap space/4 and its icon size/16. Details row: its header's minimum height and side padding
//      (row/details-height, row/details-padding-x). Fund row: its main row's height, side padding, top padding and
//      bottom padding (row/height, row/padding-x, row/padding-top, row/padding-bottom), each cell's side padding
//      (row/cell-padding-x; the sell amount space/4 in both densities), and the height of each content row, the row
//      that holds a cell's value, as tall as the Amount input (field/height-sm), in every cell that has a value. Lot
//      detail header: its height (row/nested-header-height), side padding (row/padding-x) and each cell's side padding
//      (row/cell-padding-x). Lot detail row: its main row's height (row/nested-height) and side padding, each cell's side
//      padding and content row (field/height-sm), the read-only shares' width (size/120); in hold-period rows the
//      notice's minimum height (row/details-height) and side paddings (row/padding-x, then row/cell-padding-x), and the
//      bar's left stroke (stroke/accent). Lot details table: the heading's height (row/nested-header-height). Lot detail
//      totals: the heading's height (row/nested-header-height), the totals row's height (row/totals-height) and side
//      padding (row/padding-x), each cell's side padding (row/cell-padding-x) and the gain or loss's gap (space/4). Fund
//      table header: its height (row/header-height), side padding (row/padding-x) and each cell's side padding
//      (row/cell-padding-x; the sell amount space/4). Notice, the same in both densities: space/16 inside on every side,
//      space/12 between its parts, the icon's frame space/2 above and below its size/16 glyph, the action's frame space/2
//      above and below its size/16 line, the warning bar's left stroke (stroke/accent).
//   5. The Fund row's Sell amount in active rows: the "Sell amount" label is always shown, by no property; under it the
//      read-only amount, hidden by default and shown by Show read-only amount, and the Amount input, shown by default by
//      Show sell amount input. The Lot detail row's Shares to sell, the same way: the Amount input and the All checkbox
//      shown by default by Show shares input, the read-only shares hidden by default and shown by Show read-only shares.
//   6. Fund table header: surface/subtle, a border/default line on its top and bottom only (1px each), headings only for
//      Fund and Position, and each cell as wide as the Fund row's cell of the same name (read from the built Fund row).
//   7. Lot detail totals: each cell as wide as the Lot detail header's (read from the built header); the arrow shown in
//      gain and loss and hidden in none; the gain or loss figure and its arrow in finance/gain, finance/loss or
//      text/primary by Direction; the total shares left-aligned (under their label, the fields' left edge above).
//   8. Notice: each tone's surface, glyph and icon color (warning: status/warning-surface, the warning sign in
//      status/warning-icon, the bar in status/warning-accent and no stroke; neutral: status/neutral-surface, the information
//      sign in status/neutral-icon, a 1px border/subtle stroke on every side, not counted in the layout, and no bar); the
//      action a link sm Button, exposed, on the first line of text: a vertical frame hugging a line 16 tall at the top
//      (one line, 20, with its padding), the line fixed, hugging its width and centering the link (so the link sets no
//      height), shown by Show action; the title shown by Show title.
//  10. Summary banner: each account type's columns, in order, with their labels (written here, not read from
//      definitions/banner.ts); status/info-surface; a border/summary divider on the left of every column but the first;
//      its padding (space/16 above and below, space/24 at the sides), each column's side padding (space/12) and gap
//      (space/4), the value row's height (size/32) and the detail line's (size/16), nothing bound to a Density variable;
//      text styles (labels Eyebrow, the sale total Title, the rate Body-strong, the YTD lines and the share Label, the tax
//      and the penalty Heading); the gains and the impact lines exposed Figures (large, small); Change and Target
//      allocation Link (sm) instances; Breakdown and Why? exposed, closed Expandable detail instances saying Breakdown
//      and Why?; Change shown by Show change and absent in a Roth IRA, Breakdown by Show breakdown, Why? by Show why and
//      absent in a taxable account.
//  11. No Button instance, on any page and nested ones included, draws a stroke its main component doesn't (primary's and
//      the link kind's strokes are border/transparent; a paint's own opacity doesn't reach instances).
//  12. Link: its Label in Label-link (sm) or Body-link (md), underlined; no Link instance, on any page and nested ones
//      included, draws a stroke (a link has none). The Summary banner's Change and Target allocation are Link sm
//      instances (row 10).
//  13. Radio: its Label in Body-medium; its circle size/16 and, when checked, its dot size/8 (row 4). At lg its Label in
//      Heading over its Description in Body; its circle size/24, its dot size/12, in a card size/320 wide with space/16
//      inside; every lg instance draws its card (surface/raised with a stroke/1 border/strong edge, surface/hover on
//      hover; checked, surface/selected with a stroke/2 accent/default edge) and has its Content slot. Every Radio
//      instance on any page draws its 2px ring in its Checked and State's color (unchecked border/strong, checked
//      accent/default, accent/hover on hover, border/disabled when disabled), and a dot in the ring's color exactly when
//      checked.
//  14. Allocation stacked bar: every instance on any page draws its kind's picture: a track 320 wide with no fill, its
//      segments Stocks, Bonds and Reserves in that order, 2px apart (space/2), each as wide as its kind's share of the
//      316 between the gaps (the last the rest; recomputed here from definitions/sample.ts), in its chart color (the
//      target's lighter ones); at md the kind's whole percents on the segments of 8% or more, in chart/label (the
//      target's chart/label-target), at sm none. Every kind has at least one instance to read. Its sizes (row 4): the
//      track size/320 wide and size/24 or size/12 tall, as are its segments, the row label size/64, the legend's dots
//      size/8.
//  15. Popover: its placeholder in Body (row 2); its width size/320, space/16 inside and space/12 between items (its
//      slot's too), the accent bar's top stroke stroke/accent (row 4), nothing bound to a Density variable. Every Popover
//      instance on any page, nested ones included (each coach mark's tip): exactly one drop shadow, its color, offset y
//      and blur bound to shadow/popover, elevation/popover-y and elevation/popover-blur and drawn from them in the
//      instance's theme (a main's stored shadow color isn't what it draws, so instances are read); surface/raised; a
//      1px (stroke/1) border/subtle edge on every side; radius/md; its width bound to size/320 (a Kebab menu's menu to
//      size/160); its Content slot; the accent bar, an accent/beacon stroke/accent line on its top, shown exactly when
//      Show accent is on. At least one instance with the accent and one without.
//  16. Coach mark: its target and beacon size/24, its dot size/12 (row 4). Every Coach mark instance on any page: a
//      size/12 accent/beacon dot in a size/24 target, surface/hover only when hovered, a focus ring only when focused;
//      closed, no tip; expanded, a visible Popover instance "Tip", absolute at (−296, 32) (right edges aligned, 8 below
//      the beacon), its accent on, its slot's "Tip text" in Body and text/primary with words in it, and "Got it" a
//      primary sm Button filling the tip, labeled Got it. At least one open and one closed instance.
//  17. Badge: in the set, each variant's icon is its Icon's glyph (warning, clock, info, check). Every Badge instance on
//      any page, nested ones included: its tone's fill and ink (warning status/warning-solid with text/on-warning;
//      neutral, info, success status/neutral-solid, status/info-solid, status/success-solid with text/on-solid) for the
//      label and the icon, the icon shown exactly when Show icon is on. At least one instance of each tone.
//  18. Segmented control: its labels Body-strong (row 2); its padding space/2, its border stroke/control (md) or stroke/1
//      (sm), each segment size/32 or size/28 tall with space/16 or space/12 at its sides and space/6 before its label,
//      md's icons size/16 (row 4), nothing bound to a Density variable. In the set, md's icons are the automated and
//      manual glyphs, sm has none, and the border counts in the layout. Every instance on any page: surface/raised, a
//      border/strong border on every side, radius/pill; the selected segment accent/default with text/on-solid label and icon, the
//      other no fill (surface/hover when hovered) with text/primary; the focus ring exactly when focused; md's icons
//      following Show icons. At least one instance of each size with each segment selected. lg is as md, size/320 wide,
//      its two segments sharing that width, size/48 tall with space/8 at their sides.
//  19. Kebab menu: its target, its button size/24 and its icon size/16 (row 4); in the set, the icon is the kebab glyph.
//      Every instance on any page: the button size/24, its icon text/primary, surface/hover when hovered or open (no
//      fill otherwise), the focus ring only when focused and closed; closed, no menu; open, a visible Popover instance
//      "Menu" 160 wide, its width bound to size/160, absolute at (−136, 32) (right edges aligned, 8 below the button), no
//      accent, its slot's "Items" holding Item 1 and Item 2, each size/32 tall with words in Body and text/primary, Item 2
//      surface/hover exactly when hovered, Item 1's focus ring exactly when focused. At least one closed instance, and
//      one open instance in each State (the items' hover and focus show only in an open menu).
//  20. Expandable detail: its label Label (row 2); its line size/16, its gap space/4, its chevron size/16 (row 4); in the
//      set, the chevron glyph. Every instance on any page, the Summary banner's included: the label and the chevron in
//      text/muted-on-tint (text/primary when hovered), the chevron turned over exactly when open, the focus ring exactly
//      when focused; closed, no panel; open, a visible Popover instance "Panel" absolute at (0, 24) (left edges aligned, 8
//      below the line), no accent, its slot's "Detail text" in Body and text/primary with words in it. At least one open
//      and one closed.
//  21. Notice: every instance on any page draws its tone's surface and icon color, and its edge (neutral border/subtle,
//      success status/success-border, a 1px stroke/1 on every side; warning none). At least one instance of each tone.
//      Row 8 holds the same looks for the set (success: status/info-surface, the success glyph in status/success-icon).
//   9. Figure: its value in its Direction's color (none text/primary, gain finance/gain, loss finance/loss, toward
//      finance/toward, away finance/away). Fund row: in automated and active rows the estimated gains and the Impact are
//      exposed Figure instances (medium for the gains, small for the Impact), and the set has no text property for them;
//      in every row the symbol is drawn as Link md, Body-link (row 2) in text/link, still referenced by Symbol.
//  22. Scenario card: in the set, its parts in order, its width (size/448), surface, edge and corners; the heading's
//      surface and rule, horizontal and centering its items: the name and account (vertical: the Name referenced by Name,
//      over the account, a row space/4 apart of its name, referenced by Account name, filling and truncating, then its
//      masked number, referenced by Account number, hugging and never truncating, each the system recommendation's and
//      text/muted-on-tint), then
//      its exposed Badge (by Mode's tone and words, no icon) and closed Kebab menu; the Funds slot, its rows' cells as wide
//      as the column headings, each symbol drawn as Link md (Body-link, text/link), their gains colored by sign; the tax
//      summary's lines in order (no Effective rate line), colored by sign or muted, the rules before the net and the
//      total, and last Breakdown (an exposed, closed Expandable detail) at the right under the total; the three md bars, only the current
//      one with its legend; each mix heading its legend dot (the class's chart color, a pill) then its words in
//      text/primary, at its column's width (64, 64, 68); the gap row on surface/muted, the gaps finance/away unless
//      0.0%; the narrative an exposed neutral Notice without title or action, filling; Edit scenario and Review order. Its
//      text styles (row 2: the name and titles Body-strong, the account Label, the headings Eyebrow, the lines Body or
//      Body-strong with their numeric styles, the mix table Label and Label-numeric, the gaps Label-strong-numeric) and
//      sizes (row 4: the width, the heading's and each fund row's height row/nested-height, the column headings', titles',
//      lines' and mix rows' row/details-height, Breakdown's line size/16, the dots size/8, the paddings space/16 at the
//      sides and space/12 above and below, the gaps space/8, the dots space/4 before their words).
//  23. Dialog: in the set, every variant's parts in order (Header, Content, Footer; and last the warning bar, Accent, in
//      the warning tone only); its width bound to size/520, size/560 or size/800 by Size; surface/raised, radius/md,
//      clipping, no stroke and no effect; the header horizontal and aligned to the top, holding the warning sign (warning
//      only: the warning glyph in status/warning-icon, in a frame one line tall), the Title (referenced by Title, text/primary,
//      filling and wrapping) and the Close frame (shown by Show close: a size/24 round button, no fill, the close glyph in
//      text/primary); Content a slot with the set's one Content property, its placeholder "Text" filling the slot's width
//      and wrapping, no wider than the slot; the footer horizontal and left-aligned: Primary,
//      an exposed primary sm Button labeled Apply, then Third, an exposed secondary sm Button labeled Discard, shown by
//      Show third button (hidden in the main: off by default), then Secondary, an exposed secondary sm Button labeled
//      Cancel, shown by Show secondary button; the warning bar a status/warning-accent line on the left edge, absolute, as tall as the
//      dialog and stretching with it. Its text styles (row 2: the title Title, the placeholder Body) and sizes (row 4:
//      the width; space/24 inside, space/16 between its parts; the header's gap space/8; the sign's frame space/6 above
//      and below its size/16 glyph; the close frame space/2 above and below its size/24 button and size/16 glyph; the
//      slot's gap space/12; the footer's gap and top padding space/8; the bar's left stroke stroke/accent). Every Dialog
//      instance on any page: surface/raised, its width bound to its Size's token and that wide, no stroke or effect it
//      draws, the warning bar exactly in the warning tone, every text in its slot wrapping and no wider than the slot. At
//      least one instance of each tone in each Placement. At the bottom the same rules, but: size/320 wide at every Size;
//      radius/md on the top corners only; no padding or gap of its own; the title in "Words", filling the header and at
//      least size/48 tall; the close button size/48; the slot's own padding (space/16, space/8 on top); the footer
//      vertical under a stroke/1 border/default line, its Buttons lg and filling it; in the warning tone no property hides
//      Secondary.
//  24. Processing timeline: in the set, every variant holds Step 1 to Step 4 in order, horizontal, with no fill; each step
//      fills its share of the width and holds Marker then Words; each Marker holds Before, Mark, After, the lines filling
//      the rest, a stroke/1 border/default rule on their bottom except the first step's Before and the last step's After
//      (no stroke); each Mark a size/24 circle (radius/pill): the first Progress steps done (the status/success-solid fill,
//      the check glyph in text/on-solid, no stroke), the rest not yet (no fill, a stroke/1 border/default ring, the step's
//      number in text/muted); each title text/primary, centered and wrapping, each line text/muted, centered and wrapping.
//      Its text styles (row 2: the titles Body-strong, the lines Label, the numbers Label-strong) and sizes (row 4: the
//      steps' gap space/8, the markers' gap space/4, the lines size/12, the marks size/24, the glyphs size/16, the words'
//      sides space/8 and gap space/4), the same in both densities. Every Processing timeline instance on any page: as
//      many marks drawn done (filled status/success-solid) as its Progress, the rest a ring.
//  25. Summary card: in the set, every variant's parts in order (Header, Content); surface/raised, radius/md, clipping, a
//      stroke/1 border/default edge on every side, no effect; the band horizontal and centered, its tone's fill and its
//      rule on the bottom only (neutral surface/subtle and border/subtle; success status/info-surface and
//      status/success-border), holding Heading then Detail; the title referenced by Title, text/primary, truncating; the
//      Message frame shown by Show message and hidden in the main, holding the success sign in the success tone only (the
//      success glyph in status/success-icon, in a frame one line tall), then Text (referenced by Message, text/primary,
//      filling and wrapping); Detail referenced by Detail and shown by Show detail, hidden in the main, text/primary, never
//      shortened; Content a slot with the set's one Content property. Its text styles (row 2: the title Body-strong, the
//      message and the detail Body, the placeholder Body) and sizes (row 4: the band at least row/nested-height tall,
//      space/16 at its sides and space/8 above and below, space/8 between; the heading's and the message's gaps space/4;
//      the sign's frame space/2 above and below its size/16 glyph; the slot space/16 inside and space/12 between). Every
//      Summary card instance on any page: surface/raised, the border/default edge, its tone's band. At least one instance
//      of each tone.
//  26. Order fund row: in the set, every variant holds Fund, Method, Amount, Gain loss, Est tax in order, side by side;
//      Fund fills the rest, Method 120, Amount 128, Gain loss 168 and Est tax 112 wide, the last three's content at the
//      right; Est tax shown by Show est tax in every kind. header: surface/subtle between stroke/1 border/default rules
//      (top and bottom only), each cell's Label its heading (Fund, Method, Amount, Gain/loss, Est. tax) in text/primary.
//      row: no fill, a stroke/1 border/subtle rule on its bottom only; the symbol text/link (drawn as Link md) referenced
//      by Symbol, over the fund's name in text/muted, truncating, referenced by Fund name; the method text/muted
//      referenced by Method; the amount text/primary referenced by Amount; the gain or loss an exposed medium Figure; the
//      tax text/primary referenced by Est tax; no figure truncates. total: surface/muted, no rule; "Total" in text/primary;
//      the amount referenced by Amount; Method, Gain loss and Est tax empty. Its text styles (row 2: the headings
//      Label-strong; the symbol Body-link, the name Caption, the method Body, the amount Body-strong-numeric, the tax
//      Body-numeric; "Total" Body-strong) and sizes (row 4: each kind's height row/header-height, row/nested-height or
//      row/totals-height; each cell row/cell-padding-x at its sides; the rules stroke/1). Every Order fund row instance on
//      any page: its kind's fill, and a row's Figure drawn in the direction its value's sign gives (gain +, loss −). At
//      least one instance of each kind. Rows that share a frame are one table: they all show Est. tax or all hide it
//      (Review order shows it, Order submitted doesn't); at least one table of each.
//  27. Order entry: the single component holds Header, Funds, Totals, Settlement in order, with no fill or stroke; the
//      header horizontal and centered: Identity (the date referenced by Date, text/primary; then "Order number" and its
//      value referenced by Order number, both text/muted) and Status, an exposed Badge (success, the check, "Executed");
//      Funds a slot, the component's one Funds property, holding an Order fund row header and then at least one row;
//      Totals horizontal, its two groups at either end, a stroke/1 border/default rule on its top only: Sale (Total sold,
//      Net taxable gain) and Tax (Est net tax, Rate), each pair's label text/muted and value text/primary referenced by
//      its property, the rate's value text/muted referenced by Effective rate, then "effective"; the settlement's text
//      referenced by Settlement, text/muted, filling and wrapping. Its text styles (row 2: the date Body-strong, the order
//      number Label, the totals' labels Body and values Body-strong-numeric, the rate Body, the settlement Label) and sizes
//      (row 4: the header space/8 between and below, the number's space/4, the totals at least row/totals-height tall,
//      space/16 between their groups and items, space/4 in each pair, the rule stroke/1, the settlement space/8 above).
//      Every Order entry instance on any page: its slot holds an Order fund row header first, then rows.
//  28. Account group: in the set, every variant holds Band, then Funds exactly when Expanded; 1375 wide, no fill, a
//      stroke/1 border/subtle edge on every side, not counted in the layout, square corners. The band: horizontal,
//      centered, its groups at either end, surface/subtle, no stroke, holding Identity then Summary. Identity: Radio, a
//      Controls/Radio instance, not exposed, Checked as Selected and State as the variant's State (default when read
//      only), its label hidden; Account: Name (text/primary, referenced by Account name) then Number (text/muted-on-tint,
//      referenced by Account number), both whole, saying the taxable account's name and number; Badge, an exposed Data/Badge
//      (warning, the clock) saying the remaining RMD, shown by Show badge and hidden in the main. Summary: Allocation
//      (text/muted-on-tint, whole, referenced by Allocation, the taxable account's mix), then End: Balance (text/primary,
//      whole, referenced by Balance, the taxable account's) and Chevron, shown by Show chevron: the chevron glyph in
//      text/primary, turned over exactly when Expanded; surface/pressed exactly when read only and hovered (no fill
//      otherwise); its focus ring exactly when read only and focused. Funds a slot with the set's one Funds property,
//      holding a Fund table header first and then at least one Fund row. Its text styles (row 2: the name Body-strong, the
//      number and the mix Label, the balance Body-strong-numeric) and sizes (row 4: the edge stroke/1; the band row/height
//      tall with row/details-padding-x at its sides, space/16 between its groups and in Summary, space/8 in Identity,
//      space/4 in Account, space/12 in End; the chevron size/24 and its glyph size/16). Every Account group instance on any
//      page: its band surface/subtle, its slot shown exactly when expanded, its Radio's Checked its Selected; at least one
//      selected, one unselected and one read-only instance, and one whose slot holds an automated, an active and an
//      inactive Fund row (so every column of a fund shows inside a group).
//  29. Page title: the single component holds Title then Mode, horizontal, its parts at either end, centered, 1375 wide,
//      no fill or stroke; Title referenced by Title, text/primary, never shortened; Mode horizontal and centered, shown by
//      Show mode toggle, holding Toggle (an exposed Controls/Segmented control, md, its labels Automated and Manual) then
//      Beacon (a closed Feedback/Coach mark at rest, not exposed, shown by Show coach mark). Its text style (row 2: the
//      title Display) and sizes (row 4: Mode's gap space/8).
//  30. Header link: in the set, each variant holds Icon then Label (and the focus ring when focused); the icon is its
//      Icon's header icon (definitions/glyphs.ts's HEADER_ICONS, on its 24 grid) in text/primary; the label referenced by
//      Label in text/primary; no fill; the focus ring exactly when focused. Its text style (row 2: Body, Body-link under
//      the pointer) and sizes (row 4: space/4 between and above and below, space/8 at its sides, the icon size/24).
//  31. Top item: in the set, each variant holds Content then Line (then the focus ring when focused and closed, then the
//      menu when expanded); Content holds Label (referenced by Label, text/primary) then Chevron (the chevron glyph in
//      text/primary, shown by Show chevron, turned over exactly when expanded); Line text/primary exactly when current,
//      expanded or under the pointer, no fill otherwise; no fill on the item. Expanded: a visible Popover instance "Menu",
//      exposed, its width bound to size/200 and 200 wide, absolute at (0, 48) (left edges aligned, 8 below the item), no
//      accent, its slot's "Items" holding Item 1 to Item 4, each size/32 tall with words, Item 2's label Body-link exactly
//      when hovered (the others Body), Item 1's focus ring exactly when focused. Its text style (row 2: the label Body, or
//      Body-strong when current) and sizes (row 4: size/40 tall, space/16 at its sides, the content's gap space/4, the
//      chevron size/16, the line stroke/2). Every Top item instance on any page: its line by its Current, Expanded and
//      State. At least one current, one closed and one open instance, and one plain link: Show chevron off, its chevron
//      hidden (a boolean, so it doesn't show when browsing variants).
//  32. App header: the single component holds Row 1, Rule, Row 2, 1375 wide, surface/raised, exactly one drop shadow,
//      its color and blur bound to shadow/header and elevation/header-blur, its offsets and spread 0. Row 1: Identity
//      then Features, at either end, centered; Identity holds Mark (accent/default, holding Letter, referenced by Letter,
//      text/on-solid), Divider (border/default) and Name (referenced by Product name, text/muted); Features, shown by Show
//      features, holds Feature 1 to Feature 6, exposed Navigation/Header links with the icons search, help, messages,
//      documents, profile, sign-out in order. Rule (border/subtle) and Row 2 shown by Show top items; Row 2 holds Item 1
//      to Item 6, exposed Navigation/Top items, Item 1 current, Item 5 shown by Show item 5, Item 6 by Show item 6 and
//      hidden in the main. Its text styles (row 2: the letter Title, the name Small) and sizes (row 4: Row 1 size/64 tall,
//      space/32 on the left and space/24 on the right; Identity's gap space/12; the mark size/36; the divider stroke/1 by
//      size/24; the rule stroke/1; Row 2 size/40 tall, space/16 at its sides).
//  33. Section tab: in the set, each variant holds Content then Line (and the focus ring when focused); the label
//      referenced by Label, text/primary; Line accent/default when selected, text/primary under the pointer, no fill
//      otherwise; no fill on the tab; the focus ring exactly when focused. Its text style (row 2: Body, Body-strong when
//      selected) and sizes (row 4: size/48 tall, space/12 at its sides, the line stroke/2). Every Section tab instance on
//      any page: its line by its Selected and State. At least one selected and one unselected instance.
//  34. Section tabs: the single component holds Tabs then Rule, 1375 wide, surface/raised; Tabs holds Tab 1 to Tab 8,
//      exposed Navigation/Section tabs, Tab 1 selected and the others not; Tab 3 to Tab 8 each shown by its Show tab
//      boolean and hidden in the main; Rule border/default. Its sizes (row 4: Tabs size/48 tall, space/20 at its sides;
//      the rule stroke/1).
//  35. Value row: in the set, each variant holds Texts, then Action (change only) or Chevron (open only; the chevron
//      glyph, turned a quarter), then the focus ring (change and open, when focused), centered on its height. Texts fills
//      the rest and holds Name and Value, both starting at its top, so their first lines are level. Name fills the rest and
//      holds Label (text/muted-on-tint, shown by Show label), Strong label (text/primary, shown by Strong label, hidden in
//      the main), both referenced by Label, and Sub label (text/muted-on-tint, hidden, shown by Show sub label), all
//      wrapping. Value, shown by Show value, holds an exposed Figure (medium in a line, large in the rest; no direction) and
//      Sub value (hidden, shown by Show sub value). No text is shortened. Action text/link, referenced by Action. Every kind
//      but line has a border/subtle line at its bottom only; surface/hover exactly in change and open under the pointer. Its
//      text styles (row 2: the label, the second lines Body, the strong label Heading, the action Body-strong) and sizes
//      (row 4: size/320 wide, space/16 between, in Texts too; every kind but line at least size/48 tall, space/8 above and below and
//      space/16 at the sides, line none; the chevron size/16), the same in both densities. Every Value row instance on any
//      page shows one of its two labels. At least one instance of each kind.
//  36. Disclosure: in the set, each variant holds Row, then Content when Expanded; surface/raised, a border/default edge on
//      every side, radius/md, clipping. Row holds Words, Chevron, then the focus ring (when focused); surface/hover exactly
//      under the pointer. Words fills the rest and holds Title (text/primary) and Summary (text/muted-on-tint, shown by Show
//      summary), each referenced by its property and wrapping. The chevron is the chevron glyph in text/primary, turned over
//      exactly when Expanded. Content is a slot on the set's one Content property, a border/subtle line along its top only,
//      with no padding. Its text styles (row 2: the title Heading, the summary Body) and sizes (row 4: size/320 wide; the row
//      at least size/48 tall, space/8 above and below, space/16 at the sides and between; the chevron size/16), the same in
//      both densities. At least one closed and one open instance on a page.
//  37. Screen header: in the set, each variant is accent/default, its parts side by side and centered: Mark, Words,
//      Messages in main; Back, Words in detail. Words fills the rest and holds Title and, in detail, Subtitle (shown by
//      Show subtitle), each referenced by its property and taking the lines it needs. Mark has a text/on-solid line on
//      every side, is a square, and holds Letter, referenced by Letter. Messages, shown by Show messages, holds Icon (the messages icon)
//      and Count, shown by Show message count: an absolute pill, text/on-solid, covering only the icon's corner (8 by 8),
//      its Number
//      accent/default, referenced by Message count. Back holds Icon, the chevron turned to point left. Every word and icon
//      but the number is text/on-solid. Its text styles (row 2: Title, the subtitle Body, the letter Heading, the number
//      Label-strong) and sizes (row 4: size/320 wide, at least size/64 tall, space/8 above and below; main space/16 and
//      space/8 at its sides, space/12 between; detail space/4 and space/16, space/4 between; the mark size/32, the buttons
//      size/48, the icons size/24, the count at least size/16 wide), the same in both densities.
//  38. Bottom navigation: in the set, each variant holds Item 1 to Item 5, 1 to 3 always shown, 4 and 5 by Show item 4 (on
//      in the main) and Show item 5 (off); surface/raised, a border/default line along its top only. Each item fills an
//      equal part and holds Bar, then Content, which holds Icon (portfolio, transact, resources, profile, help, in
//      order) and Words. Exactly the current one has its bar, icon and words in accent/default; the others' bar has no
//      fill, and their icon and words are text/muted-on-tint. Words wrap. Its text styles (row 2: Label, Label-strong when
//      current) and sizes (row 4: size/320 wide, at least size/64 tall; the bar stroke/accent; the icon size/24, space/4
//      before the words), the same in both densities.
//  39. Account card: in the set, each variant holds Texts, Chevron, then the focus ring (when focused), side by side and
//      centered; surface/hover under the pointer, surface/raised otherwise, a border/default edge on every side, radius/md.
//      Texts fills the rest and holds Words, then Badge: a warning, clock Data/Badge, exposed, hidden in the main and shown
//      by Show badge. Words holds Line and Details. Line holds Name, which fills it and takes the lines it needs, and
//      Balance, both starting at its top, so the balance is level with the name's first line. Details holds Number and
//      Allocation, which wraps. Each is referenced by its property: the name and the balance text/primary, the number and
//      the mix text/muted-on-tint; none is shortened. The chevron is the chevron glyph in text/muted-on-tint, turned a
//      quarter. Its text styles (row 2: the name and the balance Heading, the number and the mix Body) and sizes (row 4:
//      size/320 wide, space/16 inside; space/8 before the chevron and the badge, space/16 between the name and the balance,
//      space/4 before the number; the chevron size/16), the same in both densities.
//  15 also: a Top item's menu is a Popover 200 wide (size/200).
// The rules are written here, not read from the specs, so a mistake in a spec can't pass its own check.

import type { ComponentCheck, LibraryChecks } from "@mcasey10/foundry/plugin/core/setup";
import { Kit, color, density, size, space, isDontExample } from "@mcasey10/foundry/plugin/core/helpers";
import { layerAt } from "./layers";
import { GLYPHS, HEADER_ICONS } from "../../definitions/glyphs";
import { accountValues, allocationPictures, scenarioCard } from "../../definitions/sample";

/** The build's variables and text styles, set when the Components page is built (the checks run after it). */
let kit: Kit | undefined;
export function useKit(k: Kit) {
  kit = k;
}
const theKit = (): Kit => {
  if (!kit) throw new Error("Copper's check rows ran before the Components page was built");
  return kit;
};


// ---------------------------------------------------------------- 11. Button instances' strokes

/**
 * Every Button instance on the library's pages, nested ones included, with whether it draws a stroke and whether its
 * main component means to. Figma draws a bound paint in an instance with its variable's color and alpha, not the
 * paint's own opacity, so a main can mean "no stroke" (opacity 0) while its instances draw one. What a main means is
 * read from the paint and its variable's value in every mode (aliases followed), since a main's paint read just after
 * a plugin writes it is the paint as written. Read here because the variable reads are asynchronous.
 */
const BUTTON_STROKES: { where: string; draws: boolean; means: boolean; main: string }[] = [];

const weighted = (n: IndividualStrokesMixin) => n.strokeTopWeight + n.strokeRightWeight + n.strokeBottomWeight + n.strokeLeftWeight > 0;
const firstPaint = (n: MinimalStrokesMixin) => (n.strokes.length ? (n.strokes[0] as Paint) : null);

/** A color variable's alpha in each mode, aliases followed (an alias to a missing variable counts as opaque). */
async function alphas(id: string, depth = 0): Promise<number[]> {
  const v = await figma.variables.getVariableByIdAsync(id);
  if (!v || depth > 8) return [1];
  const out: number[] = [];
  for (const value of Object.values(v.valuesByMode)) {
    if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") out.push(...(await alphas(value.id, depth + 1)));
    else if (value && typeof value === "object" && "r" in value) out.push("a" in value ? (value as RGBA).a : 1);
  }
  return out;
}

/** The Link, Radio and Allocation stacked bar instances on the library's pages, nested ones included, with where each
 * is and its main component's variant properties (read from the main's name), for rows 12 to 14. What they draw is read
 * from the instances themselves when the rows run. */
interface PlacedInstance {
  where: string;
  instance: InstanceNode;
  props: Record<string, string>;
}
const PLACED: Record<string, PlacedInstance[]> = {
  "Controls/Link": [], "Controls/Radio": [], "Data/Allocation stacked bar": [], "Overlay/Popover": [], "Feedback/Coach mark": [],
  "Data/Badge": [], "Controls/Segmented control": [], "Controls/Kebab menu": [], "Data/Expandable detail": [], "Feedback/Notice": [],
  "Overlay/Dialog": [], "Data/Processing timeline": [], "Data/Summary card": [], "Data/Order fund row": [], "Data/Order entry": [],
  "Data/Account group": [], "Navigation/Top item": [], "Navigation/Section tab": [], "Data/Value row": [],
  "Data/Disclosure": [],
};

/** True if a node sits inside `cover` (the cover's frame), the frame itself included. */
function insideCover(node: BaseNode, cover: FrameNode | undefined): boolean {
  if (!cover) return false;
  for (let n: BaseNode | null = node; n && n.type !== "PAGE"; n = n.parent) if (n.id === cover.id) return true;
  return false;
}

/**
 * Lists the instances rows 11 to 35 read, on every page, each with its main component read from the instance itself
 * (getMainComponentAsync, as dynamic-page requires). Nothing is keyed by a node's id: in the build that places rows in an
 * instance's slot, the slot's children and a page search give the same rows different ids (a real Figma probe), so
 * each row reads every main where it walks the node. Instances inside an annotation block's "Don't" frame are a
 * deliberate misuse and are skipped (Foundry's isDontExample), and so are those inside `cover`, the cover's frame: its
 * copy of the Scenario card is scaled, so every size in it is the copy's scale, not the library's. The plugin's last step
 * before Foundry runs the rows.
 */
export async function readInstances(pages: readonly PageNode[], cover?: FrameNode): Promise<void> {
  BUTTON_STROKES.length = 0;
  for (const list of Object.values(PLACED)) list.length = 0;
  const means = new Map<string, boolean>();
  for (const page of pages) {
    await page.loadAsync();
    for (const instance of page.findAllWithCriteria({ types: ["INSTANCE"] })) {
      if (isDontExample(instance) || insideCover(instance, cover)) continue;
      let main: ComponentNode | null = null;
      try {
        main = await instance.getMainComponentAsync();
      } catch {
        main = null;
      }
      // A single component (Popover) is placed under its own name; a variant under its set's.
      const single = !!main && main.parent?.type !== "COMPONENT_SET";
      if (!main || (single && !PLACED[main.name])) continue;
      const setName = single ? main.name : (main.parent as ComponentSetNode).name;
      const path: string[] = [];
      for (let n: BaseNode | null = instance; n && n.type !== "PAGE"; n = n.parent) path.unshift(n.name);
      const placed = PLACED[setName];
      if (placed) placed.push({ where: `${page.name} › ${path.join(" › ")}`, instance, props: single ? {} : propsOf(main) });
      if (setName !== "Controls/Button") continue;
      if (!means.has(main.id)) {
        const p = firstPaint(main);
        let m = !!p && p.visible !== false && (p.opacity ?? 1) > 0 && weighted(main);
        const id = p?.type === "SOLID" ? p.boundVariables?.color?.id : undefined;
        if (m && id) m = (await alphas(id)).some((a) => a > 0);
        means.set(main.id, m);
      }
      const p = firstPaint(instance);
      const draws = !!p && p.visible !== false && (p.opacity ?? 1) > 0 && weighted(instance);
      BUTTON_STROKES.push({ where: `${page.name} › ${path.join(" › ")}`, draws, means: means.get(main.id)!, main: main.name });
    }
  }
}

/** Row 11: no Button instance draws a stroke its main component doesn't. */
function buttonStrokeProblems(): string[] {
  return BUTTON_STROKES.filter((b) => b.draws && !b.means).map((b) => `Controls/Button: ${b.where} draws a stroke its main component (${b.main}) doesn't`);
}

/**
 * An instance's main component, read from the node itself (getMainComponentAsync), or why it can't be checked (a
 * failure, never a throw). Never through an id gathered elsewhere.
 */
async function mainOf(instance: InstanceNode): Promise<ComponentNode | string> {
  try {
    return (await instance.getMainComponentAsync()) ?? "its main component can't be read";
  } catch {
    return "its main component can't be read";
  }
}

type Bound = SceneNode & { boundVariables?: Record<string, unknown> };
const boundId = (node: SceneNode, field: string): string | undefined =>
  ((node as Bound).boundVariables?.[field] as VariableAlias | undefined)?.id;

const variantsOf = (node: ComponentNode | ComponentSetNode): ComponentNode[] =>
  node.type === "COMPONENT_SET" ? (node.children as ComponentNode[]) : [node];

/** A variant's property values, from its name ("Kind=primary, Size=md, State=default"). */
function propsOf(variant: ComponentNode): Record<string, string> {
  const props: Record<string, string> = {};
  for (const part of variant.name.split(", ")) {
    const [key, value] = part.split("=");
    props[key] = value;
  }
  return props;
}

/** Where a node sits, for messages: "Controls/Button / Kind=link, … / Label". */
function where(set: ComponentNode | ComponentSetNode, variant: ComponentNode, node: SceneNode): string {
  const path: string[] = [];
  for (let n: BaseNode | null = node; n && n !== variant; n = n.parent) path.unshift(n.name);
  return [set.name, variant.name, ...path].join(" / ");
}

// ---------------------------------------------------------------- 1. The link kind's text style

function linkProblems(set: ComponentNode | ComponentSetNode): string[] {
  const styles = theKit().styles;
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const kind = propsOf(variant).Kind;
    const label = variant.findOne((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
    if (!label) {
      problems.push(`${set.name} / ${variant.name}: no "Label" text`);
      continue;
    }
    // Written here, not read from the spec, so a mistake in the spec can't pass its own check.
    const expected = kind === "link" ? "Body-link" : "Body-strong";
    if (label.textStyleId !== styles.get(expected)?.id) problems.push(`${set.name} / ${variant.name}: "Label" doesn't use the ${expected} text style`);
    if (kind === "link" && label.textDecoration !== "UNDERLINE") {
      problems.push(`${set.name} / ${variant.name}: "Label" isn't underlined; the link kind is never marked by color alone`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 2. The newer components' text styles

/** The text style each named text layer must use, by component and variant. */
const TEXT_STYLES: Record<string, (props: Record<string, string>) => Record<string, string>> = {
  "Controls/Checkbox": (p) => ({ Label: p.Size === "lg" ? "Body" : "Label" }),
  "Controls/Link": (p) => ({ Label: p.Size === "sm" ? "Label-link" : "Body-link" }),
  "Controls/Radio": (p): Record<string, string> =>
    p.Size === "lg" ? { "Header › Text › Label": "Heading", "Header › Text › Description": "Body" } : { Label: "Body-medium" },
  "Controls/Segmented control": () => ({ "Segment 1 › Label": "Body-strong", "Segment 2 › Label": "Body-strong" }),
  "Data/Expandable detail": () => ({ Label: "Label" }),
  "Data/Value row": (p): Record<string, string> => ({
    "Texts › Name › Label": "Body",
    "Texts › Name › Strong label": "Heading",
    "Texts › Name › Sub label": "Body",
    "Texts › Value › Sub value": "Body",
    ...(p.Kind === "change" ? { Action: "Body-strong" } : {}),
  }),
  "Data/Disclosure": () => ({ "Row › Words › Title": "Heading", "Row › Words › Summary": "Body" }),
  "Overlay/Dialog": (p): Record<string, string> => ({ [p.Placement === "bottom" ? "Header › Words › Title" : "Header › Title"]: "Title", "Content › Text": "Body" }),
  "Data/Processing timeline": (p) => {
    const styles: Record<string, string> = {};
    for (let n = 1; n <= 4; n++) {
      styles[`Step ${n} › Words › Title`] = "Body-strong";
      styles[`Step ${n} › Words › Text`] = "Label";
      if (n > Number(p.Progress)) styles[`Step ${n} › Marker › Mark › Number`] = "Label-strong";
    }
    return styles;
  },
  "Data/Summary card": () => ({
    "Header › Heading › Title": "Body-strong",
    "Header › Heading › Message › Text": "Body",
    "Header › Detail": "Body",
    "Content › Text": "Body",
  }),
  "Data/Order fund row": (p) =>
    p.Kind === "header"
      ? ORDER_ROW_CELLS.reduce((all, cell) => ({ ...all, [`${cell} › Label`]: "Label-strong" }), {} as Record<string, string>)
      : p.Kind === "row"
        ? {
            "Fund › Symbol": "Body-link", "Fund › Fund name": "Caption", "Method › Value": "Body", "Amount › Value": "Body-strong-numeric",
            "Est tax › Value": "Body-numeric",
          }
        : { "Fund › Label": "Body-strong", "Amount › Value": "Body-strong-numeric" },
  "Navigation/Page title": () => ({ Title: "Display" }),
  "Navigation/Header link": (p) => ({ Label: p.State === "hover" ? "Body-link" : "Body" }),
  "Navigation/Top item": (p) => ({ "Content › Label": p.Current === "true" ? "Body-strong" : "Body" }),
  "Navigation/App header": () => ({ "Row 1 › Identity › Mark › Letter": "Title", "Row 1 › Identity › Name": "Small" }),
  "Data/Account card": () => ({
    "Texts › Words › Line › Name": "Heading", "Texts › Words › Line › Balance": "Heading",
    "Texts › Words › Details › Number": "Body", "Texts › Words › Details › Allocation": "Body",
  }),
  "Navigation/Screen header": (p): Record<string, string> =>
    p.Kind === "main"
      ? { "Words › Title": "Title", "Mark › Letter": "Heading", "Messages › Count › Number": "Label-strong" }
      : { "Words › Title": "Title", "Words › Subtitle": "Body" },
  "Navigation/Bottom navigation": (p) =>
    NAV_CURRENT.reduce((all, current, i) => ({ ...all, [`Item ${i + 1} › Content › Words`]: p.Current === current ? "Label-strong" : "Label" }), {} as Record<string, string>),
  "Navigation/Section tab": (p) => ({ "Content › Label": p.Selected === "true" ? "Body-strong" : "Body" }),
  "Data/Account group": () => ({
    "Band › Identity › Account › Name": "Body-strong",
    "Band › Identity › Account › Number": "Label",
    "Band › Summary › Allocation": "Label",
    "Band › Summary › End › Balance": "Body-strong-numeric",
  }),
  "Data/Order entry": () => ({
    "Header › Identity › Date": "Body-strong",
    "Header › Identity › Number › Label": "Label",
    "Header › Identity › Number › Value": "Label",
    "Totals › Sale › Total sold › Label": "Body",
    "Totals › Sale › Total sold › Value": "Body-strong-numeric",
    "Totals › Sale › Net taxable gain › Label": "Body",
    "Totals › Sale › Net taxable gain › Value": "Body-strong-numeric",
    "Totals › Tax › Est net tax › Label": "Body",
    "Totals › Tax › Est net tax › Value": "Body-strong-numeric",
    "Totals › Tax › Rate › Value": "Body",
    "Totals › Tax › Rate › Word": "Body",
    "Settlement › Text": "Label",
  }),
  "Data/Allocation stacked bar": (p) => ({
    "Legend › Stocks › Label": "Caption",
    "Legend › Bonds › Label": "Caption",
    "Legend › Reserves › Label": "Caption",
    "Row › Row label › Label": "Label",
    ...(p.Size === "md"
      ? { "Row › Track › Stocks › Value": "Caption", "Row › Track › Bonds › Value": "Caption", "Row › Track › Reserves › Value": "Caption" }
      : {}),
  }),
  "Input/Amount input": (p) => ({ Label: p.Size === "lg" ? "Body-strong" : "Label", Value: p.Size === "lg" ? "Title" : "Body-numeric", Helper: p.State.indexOf("error") >= 0 ? "Label-strong" : "Label" }),
  "Data/Badge": () => ({ Label: "Badge" }),
  "Data/Details row": () => ({ "Header › Message › Details text": "Small-italic", "Header › Trigger › Label": "Label" }),
  "Data/Lot detail header": () => LOT_CELLS.reduce((all, cell) => ({ ...all, [`${cell} › Label`]: "Label-strong" }), {} as Record<string, string>),
  "Data/Lot detail row": (p) => ({
    "Main row › Shares to sell › Content › Read-only shares › Value": "Body-strong-numeric",
    "Main row › Shares owned › Content › Value": "Label-numeric",
    "Main row › Total cost › Content › Value": "Label-numeric",
    "Main row › Est gain loss › Content › Value": "Label-strong-numeric",
    "Main row › Per share › Content › Value": "Label-numeric",
    "Main row › Est proceeds › Content › Value": "Label-numeric",
    "Main row › Date acquired › Content › Value": "Label",
    ...(p.Notice === "hold-period" ? { "Notice › Line › Title": "Body-strong", "Notice › Line › Text": "Label" } : {}),
  }),
  "Data/Lot details table": () => ({ "Heading › Label": "Small-strong" }),
  "Data/Lot detail totals": () => ({
    "Heading › Label": "Small-strong",
    "Totals › Shares to sell › Label": "Caption",
    "Totals › Shares to sell › Value": "Label-strong-numeric",
    "Totals › Total cost › Label": "Caption",
    "Totals › Total cost › Value": "Label-strong-numeric",
    "Totals › Est gain loss › Label": "Caption",
    "Totals › Est gain loss › Value › Text": "Label-strong-numeric",
    "Totals › Est proceeds › Label": "Caption",
    "Totals › Est proceeds › Value": "Label-strong-numeric",
    "Totals › Date acquired › Label": "Caption",
    "Totals › Date acquired › Value": "Label-numeric",
  }),
  "Data/Fund table header": () => ({ "Fund › Label": "Label-strong", "Position › Label": "Label-strong" }),
  "Feedback/Notice": () => ({ "Text › Title": "Body-strong", "Text › Body": "Small" }),
  "Data/Scenario card": () => {
    const styles: Record<string, string> = {
      "Header › Name and account › Name": "Body-strong",
      "Header › Name and account › Account › Account name": "Label",
      "Header › Name and account › Account › Account number": "Label",
      "Tax summary › Title › Label": "Body-strong",
      "Asset mix › Title › Label": "Body-strong",
    };
    for (const cell of CARD_FUND_CELLS) styles[`Fund columns › ${cell} › Label`] = "Eyebrow";
    for (const [label, strong] of CARD_SUMMARY_LINES) {
      styles[`Tax summary › ${label} › Label`] = strong ? "Body-strong" : "Body";
      styles[`Tax summary › ${label} › Value`] = strong ? "Body-strong-numeric" : "Body-numeric";
    }
    for (const c of CARD_MIX_COLUMNS) styles[`Asset mix › Table › Columns › ${c} › Label`] = "Eyebrow";
    for (const row of CARD_MIX_ROWS) {
      styles[`Asset mix › Table › ${row} › Label › Label`] = "Label";
      for (const c of CARD_MIX_COLUMNS) styles[`Asset mix › Table › ${row} › ${c} › Value`] = row === "Gap to target" ? "Label-strong-numeric" : "Label-numeric";
    }
    return styles;
  },
  // The slot's placeholder; what a use places there is checked where it's placed (the coach mark's tip, row 16).
  "Overlay/Popover": () => ({ "Content › Text": "Body" }),
  "Data/Figure": (p) => ({ Value: FIGURE_STYLES[p.Size] }),
  "Data/Summary banner": (p) => {
    const type = p["Account type"];
    const styles: Record<string, string> = {
      "Sale total › Label": "Eyebrow",
      "Sale total › Value › Text": "Title",
      "Sale total › Detail › Text": "Label",
      "Tax rate › Label": "Eyebrow",
      "Tax rate › Value › Text": "Body-strong",
      "Tax › Label": "Eyebrow",
      "Tax › Value › Text": "Heading",
      "Impact › Label": "Eyebrow",
    };
    if (type === "taxable") {
      Object.assign(styles, { "YTD realized › Label": "Eyebrow", "YTD realized › Value › Line 1": "Label", "YTD realized › Value › Line 2": "Label", "Short term gains › Label": "Eyebrow", "Long term gains › Label": "Eyebrow" });
    } else {
      Object.assign(styles, { "Gain loss › Label": "Eyebrow", "Penalty › Label": "Eyebrow", "Penalty › Value › Text": "Heading" });
    }
    return styles;
  },
  "Data/Fund row": (p) => ({
    "Main row › Fund › Fund name": "Label",
    "Main row › Fund › Content › Symbol": "Body-link",
    "Main row › Position › Shares": "Eyebrow",
    "Main row › Position › Content › Balance": "Body-strong-numeric",
    ...(p.Mode === "inactive"
      ? {}
      : {
          "Main row › Sell amount › Label": "Eyebrow",
          "Main row › Sell amount › Content › Value": "Body-strong-numeric",
          "Main row › Cost basis › Label": "Eyebrow",
          "Main row › Cost basis › Content › Method": "Body-strong",
          "Main row › Short term gains › Label": "Eyebrow",
          "Main row › Long term gains › Label": "Eyebrow",
          "Main row › Tax › Label": "Eyebrow",
          "Main row › Tax › Content › Value": "Body-strong-numeric",
          "Main row › Impact › Label": "Eyebrow",
        }),
  }),
};

/** A Figure's text style by Size (written here, not read from the spec). */
const FIGURE_STYLES: Record<string, string> = { large: "Heading", medium: "Body-strong-numeric", small: "Label-strong" };

/** A text layer by name anywhere in the variant, or by path ("Main row › Tax › Value") for a composite. */
const textLayer = (variant: ComponentNode, layer: string): TextNode | null => {
  const node = layer.indexOf(" › ") >= 0 ? layerAt(variant, layer.split(" › ")) : variant.findOne((n) => n.type === "TEXT" && n.name === layer);
  return node && node.type === "TEXT" ? node : null;
};

function textStyleProblems(set: ComponentNode | ComponentSetNode): string[] {
  const styles = theKit().styles;
  const rule = TEXT_STYLES[set.name];
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const [layer, expected] of Object.entries(rule(propsOf(variant)))) {
      const text = textLayer(variant, layer);
      if (!text) problems.push(`${set.name} / ${variant.name}: no "${layer}" text`);
      else if (text.textStyleId !== styles.get(expected)?.id) problems.push(`${where(set, variant, text)}: doesn't use the ${expected} text style`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 3. Nothing unbound

const STROKE_WIDTHS = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"];
const RADII = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
const SPACING = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"];
const HAS_RADIUS = ["FRAME", "COMPONENT", "RECTANGLE"];

function paintsUnbound(paints: ReadonlyArray<Paint> | PluginAPI["mixed"] | undefined): boolean {
  if (!Array.isArray(paints)) return false;
  return paints.some((p: Paint) => p.visible !== false && !(p.type === "SOLID" && p.boundVariables?.color));
}

function unboundProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    for (const node of [variant as SceneNode, ...variant.findAll()]) {
      const missing: string[] = [];
      if ("fills" in node && paintsUnbound(node.fills as ReadonlyArray<Paint>)) missing.push("fill");
      if ("strokes" in node && node.strokes.length) {
        if (paintsUnbound(node.strokes)) missing.push("stroke");
        missing.push(...STROKE_WIDTHS.filter((f) => (node as unknown as Record<string, unknown>)[f] !== 0 && !boundId(node, f)));
      }
      if (HAS_RADIUS.indexOf(node.type) >= 0) missing.push(...RADII.filter((f) => !boundId(node, f)));
      if ("layoutMode" in node && node.layoutMode !== "NONE") missing.push(...SPACING.filter((f) => !boundId(node, f)));
      if (missing.length) problems.push(`${where(set, variant, node)}: not bound to a variable: ${missing.join(", ")}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 4. Sizes

/** A binding a size must have: [node, field, the variable, how a message names it]. */
type Binding = [SceneNode | null, string, Variable, string];

/** The bindings each variant's sizes must have, by component. */
function sizeBindings(setName: string, variant: ComponentNode): Binding[] {
  const k = theKit();
  const p = propsOf(variant);
  const md = p.Size === "md";
  const d = (token: string): [Variable, string] => [density(k, token), `the Density variable ${token}`];
  const s = (token: string): [Variable, string] => [size(k, token), `the Size variable ${token}`];
  const sp = (token: string): [Variable, string] => [space(k, token), `the Spacing variable ${token}`];
  if (setName === "Controls/Button") {
    // lg, the touch size: the same in both densities, at least 48 tall.
    if (p.Size === "lg") {
      const side = sp(p.Kind === "link" ? "space/0" : "space/28");
      return [
        [variant, "width", ...s("size/320")],
        [variant, "minHeight", ...s("size/48")],
        [variant, "paddingLeft", ...side],
        [variant, "paddingRight", ...side],
      ];
    }
    if (p.Kind === "link") return [];
    const padding = md ? "control/padding-x" : "control/padding-x-sm";
    return [
      [variant, "height", ...d(md ? "control/height" : "control/height-sm")],
      [variant, "paddingLeft", ...d(padding)],
      [variant, "paddingRight", ...d(padding)],
    ];
  }
  if (setName === "Controls/Checkbox") {
    const box = variant.findChild((n) => n.type === "FRAME" && n.name === "Box");
    const side = s(p.Size === "lg" ? "size/24" : "size/16");
    return [
      [box, "width", ...side],
      [box, "height", ...side],
      ...(p.Size === "lg" ? ([[variant, "minWidth", ...s("size/48")], [variant, "minHeight", ...s("size/48")]] as Binding[]) : []),
    ];
  }
  // Link hugs its line: no size of its own; nothing in it is bound to a Density variable (checked below).
  if (setName === "Controls/Link") return [];
  if (setName === "Controls/Segmented control") {
    const lg = p.Size === "lg";
    const each: Binding[] = lg ? [[variant, "width", ...s("size/320")]] : [];
    for (const name of ["Segment 1", "Segment 2"]) {
      const segment = variant.findChild((n) => n.type === "FRAME" && n.name === name) as FrameNode | null;
      const side = sp(md ? "space/16" : lg ? "space/8" : "space/12");
      each.push(
        [segment, "height", ...s(md ? "size/32" : lg ? "size/48" : "size/28")],
        [segment, "paddingLeft", ...side],
        [segment, "paddingRight", ...side],
        [segment, "itemSpacing", ...sp("space/6")]
      );
      if (md || lg) {
        const icon = segment?.findChild((n) => n.type === "FRAME" && n.name === "Icon") ?? null;
        each.push([icon, "width", ...s("size/16")], [icon, "height", ...s("size/16")]);
      }
    }
    const border = s(md || lg ? "stroke/control" : "stroke/1");
    return [
      [variant, "paddingTop", ...sp("space/2")],
      [variant, "paddingBottom", ...sp("space/2")],
      [variant, "paddingLeft", ...sp("space/2")],
      [variant, "paddingRight", ...sp("space/2")],
      [variant, "strokeTopWeight", ...border],
      [variant, "strokeRightWeight", ...border],
      [variant, "strokeBottomWeight", ...border],
      [variant, "strokeLeftWeight", ...border],
      ...each,
    ];
  }
  if (setName === "Controls/Kebab menu") {
    const button = variant.findChild((n) => n.type === "FRAME" && n.name === "Button") as FrameNode | null;
    const icon = button?.findChild((n) => n.type === "FRAME" && n.name === "Icon") ?? null;
    return [
      [variant, "width", ...s("size/24")],
      [variant, "height", ...s("size/24")],
      [button, "width", ...s("size/24")],
      [button, "height", ...s("size/24")],
      [icon, "width", ...s("size/16")],
      [icon, "height", ...s("size/16")],
    ];
  }
  if (setName === "Data/Expandable detail") {
    const chevron = variant.findChild((n) => n.type === "FRAME" && n.name === "Chevron");
    return [
      [variant, "height", ...s("size/16")],
      [variant, "itemSpacing", ...sp("space/4")],
      [chevron, "width", ...s("size/16")],
      [chevron, "height", ...s("size/16")],
    ];
  }
  if (setName === "Overlay/Popover") {
    const accent = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
    const content = variant.findChild((n) => n.name === "Content");
    return [
      [variant, "width", ...s("size/320")],
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [variant, "itemSpacing", ...sp("space/12")],
      [content, "itemSpacing", ...sp("space/12")],
      [accent, "strokeTopWeight", ...s("stroke/accent")],
    ];
  }
  if (setName === "Feedback/Coach mark") {
    const beacon = variant.findChild((n) => n.type === "FRAME" && n.name === "Beacon");
    const dot = (beacon && "findChild" in beacon ? beacon.findChild((n) => n.type === "FRAME" && n.name === "Dot") : null) as FrameNode | null;
    return [
      [variant, "width", ...s("size/24")],
      [variant, "height", ...s("size/24")],
      [beacon, "width", ...s("size/24")],
      [beacon, "height", ...s("size/24")],
      [dot, "width", ...s("size/12")],
      [dot, "height", ...s("size/12")],
    ];
  }
  if (setName === "Controls/Radio") {
    const lg = p.Size === "lg";
    const circle = layerAt(variant, lg ? ["Header", "Circle"] : ["Circle"]) as FrameNode | null;
    const dot = (circle?.findChild((n) => n.type === "FRAME" && n.name === "Dot") ?? null) as FrameNode | null;
    const side = s(lg ? "size/24" : "size/16");
    const dotSide = s(lg ? "size/12" : "size/8");
    // lg's card: space/16 inside, and its slot lined up with the text (the circle and its gap).
    const card: Binding[] = lg
      ? [
          [variant, "width", ...s("size/320")],
          ...(["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"] as const).map((f): Binding => [variant, f, ...sp("space/16")]),
          [layerAt(variant, ["Header"]), "itemSpacing", ...sp("space/12")],
          [layerAt(variant, ["Content"]), "paddingLeft", ...s("size/36")],
        ]
      : [];
    return [
      [circle, "width", ...side],
      [circle, "height", ...side],
      ...(p.Checked === "true" ? ([[dot, "width", ...dotSide], [dot, "height", ...dotSide]] as Binding[]) : []),
      ...card,
    ];
  }
  if (setName === "Data/Allocation stacked bar") {
    const height = p.Size === "md" ? "size/24" : "size/12";
    const track = layerAt(variant, ["Row", "Track"]);
    const segments: Binding[] = [];
    for (const name of ["Stocks", "Bonds", "Reserves"]) {
      segments.push([layerAt(variant, ["Row", "Track", name]), "height", ...s(height)]);
      const dot = layerAt(variant, ["Legend", name, "Dot"]);
      segments.push([dot, "width", ...s("size/8")], [dot, "height", ...s("size/8")]);
    }
    return [
      [variant, "itemSpacing", ...sp("space/4")],
      [layerAt(variant, ["Legend"]), "itemSpacing", ...sp("space/16")],
      [layerAt(variant, ["Row"]), "itemSpacing", ...sp("space/8")],
      [layerAt(variant, ["Row", "Row label"]), "width", ...s("size/64")],
      [track, "width", ...s("size/320")],
      [track, "height", ...s(height)],
      [track, "itemSpacing", ...sp("space/2")],
      ...segments,
    ];
  }
  if (setName === "Data/Badge") {
    const icon = variant.findChild((n) => n.type === "FRAME" && n.name === "Icon");
    return [
      [variant, "paddingTop", ...sp("space/2")],
      [variant, "paddingBottom", ...sp("space/2")],
      [variant, "paddingLeft", ...sp("space/8")],
      [variant, "paddingRight", ...sp("space/8")],
      [variant, "itemSpacing", ...sp("space/4")],
      [icon, "width", ...s("size/16")],
      [icon, "height", ...s("size/16")],
    ];
  }
  if (setName === "Data/Details row") {
    const header = variant.findChild((n) => n.type === "FRAME" && n.name === "Header");
    return [
      [header, "minHeight", ...d("row/details-height")],
      [header, "paddingLeft", ...d("row/details-padding-x")],
      [header, "paddingRight", ...d("row/details-padding-x")],
    ];
  }
  if (setName === "Data/Fund row") {
    const main = variant.findChild((n) => n.type === "FRAME" && n.name === "Main row") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of FUND_ROW_CELLS) {
      const cell = (main?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      const padding = name === "Sell amount" ? sp("space/4") : d("row/cell-padding-x");
      cells.push([cell, "paddingLeft", ...padding], [cell, "paddingRight", ...padding]);
      if (FUND_ROW_VALUES[p.Mode]?.indexOf(name) >= 0) {
        const content = cell?.findChild((n) => n.type === "FRAME" && n.name === "Content") ?? null;
        cells.push([content, "height", ...d("field/height-sm")]);
      }
    }
    return [
      [main, "height", ...d("row/height")],
      [main, "paddingLeft", ...d("row/padding-x")],
      [main, "paddingRight", ...d("row/padding-x")],
      [main, "paddingTop", ...d("row/padding-top")],
      [main, "paddingBottom", ...d("row/padding-bottom")],
      ...cells,
    ];
  }
  if (setName === "Data/Lot detail header") {
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name);
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")]);
    }
    return [
      [variant, "height", ...d("row/nested-header-height")],
      [variant, "paddingLeft", ...d("row/padding-x")],
      [variant, "paddingRight", ...d("row/padding-x")],
      ...cells,
    ];
  }
  if (setName === "Data/Lot detail row") {
    const main = variant.findChild((n) => n.type === "FRAME" && n.name === "Main row") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = (main?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      const content = cell?.findChild((n) => n.type === "FRAME" && n.name === "Content") ?? null;
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")], [content, "height", ...d("field/height-sm")]);
    }
    const hold: Binding[] = [];
    if (p.Notice === "hold-period") {
      const notice = variant.findChild((n) => n.type === "FRAME" && n.name === "Notice") as FrameNode | null;
      const line = notice?.findChild((n) => n.type === "FRAME" && n.name === "Line") ?? null;
      const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
      hold.push(
        [notice, "minHeight", ...d("row/details-height")],
        [notice, "paddingLeft", ...d("row/padding-x")],
        [notice, "paddingRight", ...d("row/padding-x")],
        [line, "paddingLeft", ...d("row/cell-padding-x")],
        [line, "paddingRight", ...d("row/cell-padding-x")],
        [bar, "strokeLeftWeight", ...s("stroke/accent")]
      );
    }
    return [
      [main, "height", ...d("row/nested-height")],
      [main, "paddingLeft", ...d("row/padding-x")],
      [main, "paddingRight", ...d("row/padding-x")],
      ...cells,
      [layerAt(variant, ["Main row", "Shares to sell", "Content", "Read-only shares"]), "width", ...s("size/120")],
      ...hold,
    ];
  }
  if (setName === "Data/Lot details table") {
    return [[variant.findChild((n) => n.type === "FRAME" && n.name === "Heading"), "height", ...d("row/nested-header-height")]];
  }
  if (setName === "Data/Lot detail totals") {
    const totals = variant.findChild((n) => n.type === "FRAME" && n.name === "Totals") as FrameNode | null;
    const cells: Binding[] = [];
    for (const name of LOT_CELLS) {
      const cell = (totals?.findChild((n) => n.type === "FRAME" && n.name === name) ?? null) as FrameNode | null;
      cells.push([cell, "paddingLeft", ...d("row/cell-padding-x")], [cell, "paddingRight", ...d("row/cell-padding-x")]);
    }
    return [
      [variant.findChild((n) => n.type === "FRAME" && n.name === "Heading"), "height", ...d("row/nested-header-height")],
      [totals, "height", ...d("row/totals-height")],
      [totals, "paddingLeft", ...d("row/padding-x")],
      [totals, "paddingRight", ...d("row/padding-x")],
      ...cells,
      [layerAt(variant, ["Totals", "Est gain loss", "Value"]), "itemSpacing", ...sp("space/4")],
    ];
  }
  if (setName === "Feedback/Notice") {
    const icon = variant.findChild((n) => n.type === "FRAME" && n.name === "Icon") as FrameNode | null;
    const glyph = icon?.findChild((n) => n.type === "FRAME" && n.name === "Glyph") ?? null;
    const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent");
    const action = variant.findChild((n) => n.type === "FRAME" && n.name === "Action") as FrameNode | null;
    const line = action?.findChild((n) => n.type === "FRAME" && n.name === "Line") ?? null;
    return [
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [variant, "itemSpacing", ...sp("space/12")],
      [icon, "paddingTop", ...sp("space/2")],
      [icon, "paddingBottom", ...sp("space/2")],
      [glyph, "width", ...s("size/16")],
      [glyph, "height", ...s("size/16")],
      [action, "paddingTop", ...sp("space/2")],
      [action, "paddingBottom", ...sp("space/2")],
      [line, "height", ...s("size/16")],
      ...(p.Tone === "warning" ? ([[bar, "strokeLeftWeight", ...s("stroke/accent")]] as Binding[]) : []),
    ];
  }
  if (setName === "Data/Fund table header") {
    const cells: Binding[] = [];
    for (const name of FUND_ROW_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name);
      const padding = name === "Sell amount" ? sp("space/4") : d("row/cell-padding-x");
      cells.push([cell, "paddingLeft", ...padding], [cell, "paddingRight", ...padding]);
    }
    return [
      [variant, "height", ...d("row/header-height")],
      [variant, "paddingLeft", ...d("row/padding-x")],
      [variant, "paddingRight", ...d("row/padding-x")],
      ...cells,
    ];
  }
  // Figure hugs its text: it has no size of its own, and nothing in it is bound to a Density variable (checked below).
  if (setName === "Data/Figure") return [];
  if (setName === "Data/Value row") {
    const line = p.Kind === "line";
    const chevron = layerAt(variant, ["Chevron"]);
    return [
      [variant, "width", ...s("size/320")],
      [variant, "itemSpacing", ...sp("space/16")],
      [variant, "paddingTop", ...sp(line ? "space/0" : "space/8")],
      [variant, "paddingBottom", ...sp(line ? "space/0" : "space/8")],
      [variant, "paddingLeft", ...sp(line ? "space/0" : "space/16")],
      [variant, "paddingRight", ...sp(line ? "space/0" : "space/16")],
      ...(line ? [] : ([[variant, "minHeight", ...s("size/48")]] as Binding[])),
      [layerAt(variant, ["Texts"]), "itemSpacing", ...sp("space/16")],
      ...(p.Kind === "open" ? ([[chevron, "width", ...s("size/16")], [chevron, "height", ...s("size/16")]] as Binding[]) : []),
    ];
  }
  if (setName === "Data/Disclosure") {
    const row = layerAt(variant, ["Row"]);
    const chevron = layerAt(variant, ["Row", "Chevron"]);
    return [
      [variant, "width", ...s("size/320")],
      [row, "minHeight", ...s("size/48")],
      [row, "itemSpacing", ...sp("space/16")],
      [row, "paddingTop", ...sp("space/8")],
      [row, "paddingBottom", ...sp("space/8")],
      [row, "paddingLeft", ...sp("space/16")],
      [row, "paddingRight", ...sp("space/16")],
      [chevron, "width", ...s("size/16")],
      [chevron, "height", ...s("size/16")],
    ];
  }
  if (setName === "Overlay/Dialog") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const width = DIALOG_WIDTH[p.Size];
    const sides = (node: SceneNode | null, token: string): Binding[] =>
      ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"].map((f) => [node, f, ...sp(token)] as Binding);
    const warning: Binding[] =
      p.Tone === "warning"
        ? [
            [at("Header › Icon"), "paddingTop", ...sp(p.Placement === "bottom" ? "space/16" : "space/6")],
            [at("Header › Icon"), "paddingBottom", ...sp(p.Placement === "bottom" ? "space/16" : "space/6")],
            [at("Header › Icon › Glyph"), "width", ...s("size/16")],
            [at("Header › Icon › Glyph"), "height", ...s("size/16")],
            [at("Accent"), "strokeLeftWeight", ...s("stroke/accent")],
          ]
        : [];
    if (p.Placement === "bottom") {
      return [
        [variant, "width", ...s("size/320")],
        ...sides(variant, "space/0"),
        [variant, "itemSpacing", ...sp("space/0")],
        [at("Header"), "itemSpacing", ...sp("space/8")],
        [at("Header"), "paddingLeft", ...sp("space/16")],
        [at("Header › Words"), "minHeight", ...s("size/48")],
        [at("Header › Words"), "paddingTop", ...sp("space/8")],
        [at("Header › Words"), "paddingBottom", ...sp("space/8")],
        [at("Header › Close › Button"), "width", ...s("size/48")],
        [at("Header › Close › Button"), "height", ...s("size/48")],
        [at("Header › Close › Button › Icon"), "width", ...s("size/16")],
        [at("Header › Close › Button › Icon"), "height", ...s("size/16")],
        [at("Content"), "itemSpacing", ...sp("space/12")],
        [at("Content"), "paddingTop", ...sp("space/8")],
        [at("Content"), "paddingBottom", ...sp("space/16")],
        [at("Content"), "paddingLeft", ...sp("space/16")],
        [at("Content"), "paddingRight", ...sp("space/16")],
        [at("Footer"), "itemSpacing", ...sp("space/8")],
        [at("Footer"), "paddingTop", ...sp("space/12")],
        [at("Footer"), "paddingBottom", ...sp("space/16")],
        [at("Footer"), "paddingLeft", ...sp("space/16")],
        [at("Footer"), "paddingRight", ...sp("space/16")],
        [at("Footer"), "strokeTopWeight", ...s("stroke/1")],
        ...warning,
      ];
    }
    return [
      [variant, "width", ...(width ? s(width) : s("size/560"))],
      ...sides(variant, "space/24"),
      [variant, "itemSpacing", ...sp("space/16")],
      [at("Header"), "itemSpacing", ...sp("space/8")],
      [at("Header › Close"), "paddingTop", ...sp("space/2")],
      [at("Header › Close"), "paddingBottom", ...sp("space/2")],
      [at("Header › Close › Button"), "width", ...s("size/24")],
      [at("Header › Close › Button"), "height", ...s("size/24")],
      [at("Header › Close › Button › Icon"), "width", ...s("size/16")],
      [at("Header › Close › Button › Icon"), "height", ...s("size/16")],
      [at("Content"), "itemSpacing", ...sp("space/12")],
      [at("Footer"), "itemSpacing", ...sp("space/8")],
      [at("Footer"), "paddingTop", ...sp("space/8")],
      ...warning,
    ];
  }
  if (setName === "Data/Processing timeline") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const each: Binding[] = [];
    for (let n = 1; n <= 4; n++) {
      const step = `Step ${n}`;
      each.push(
        [at(step), "itemSpacing", ...sp("space/8")],
        [at(`${step} › Marker`), "itemSpacing", ...sp("space/4")],
        [at(`${step} › Marker › Before`), "height", ...s("size/12")],
        [at(`${step} › Marker › After`), "height", ...s("size/12")],
        [at(`${step} › Marker › Mark`), "width", ...s("size/24")],
        [at(`${step} › Marker › Mark`), "height", ...s("size/24")],
        [at(`${step} › Words`), "paddingLeft", ...sp("space/8")],
        [at(`${step} › Words`), "paddingRight", ...sp("space/8")],
        [at(`${step} › Words`), "itemSpacing", ...sp("space/4")]
      );
      if (n <= Number(p.Progress)) {
        each.push([at(`${step} › Marker › Mark › Glyph`), "width", ...s("size/16")], [at(`${step} › Marker › Mark › Glyph`), "height", ...s("size/16")]);
      } else {
        each.push([at(`${step} › Marker › Mark`), "strokeTopWeight", ...s("stroke/1")]);
      }
      if (n > 1) each.push([at(`${step} › Marker › Before`), "strokeBottomWeight", ...s("stroke/1")]);
      if (n < 4) each.push([at(`${step} › Marker › After`), "strokeBottomWeight", ...s("stroke/1")]);
    }
    return each;
  }
  if (setName === "Data/Summary card") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const success: Binding[] =
      p.Tone === "success"
        ? [
            [at("Header › Heading › Message › Icon"), "paddingTop", ...sp("space/2")],
            [at("Header › Heading › Message › Icon"), "paddingBottom", ...sp("space/2")],
            [at("Header › Heading › Message › Icon › Glyph"), "width", ...s("size/16")],
            [at("Header › Heading › Message › Icon › Glyph"), "height", ...s("size/16")],
          ]
        : [];
    return [
      [variant, "strokeTopWeight", ...s("stroke/1")],
      [at("Header"), "minHeight", ...d("row/nested-height")],
      [at("Header"), "paddingLeft", ...sp("space/16")],
      [at("Header"), "paddingRight", ...sp("space/16")],
      [at("Header"), "paddingTop", ...sp("space/8")],
      [at("Header"), "paddingBottom", ...sp("space/8")],
      [at("Header"), "itemSpacing", ...sp("space/8")],
      [at("Header"), "strokeBottomWeight", ...s("stroke/1")],
      [at("Header › Heading"), "itemSpacing", ...sp("space/4")],
      [at("Header › Heading › Message"), "itemSpacing", ...sp("space/4")],
      [at("Content"), "paddingTop", ...sp("space/16")],
      [at("Content"), "paddingBottom", ...sp("space/16")],
      [at("Content"), "paddingLeft", ...sp("space/16")],
      [at("Content"), "paddingRight", ...sp("space/16")],
      [at("Content"), "itemSpacing", ...sp("space/12")],
      ...success,
    ];
  }
  if (setName === "Data/Order fund row") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const height = ORDER_ROW_HEIGHTS[p.Kind];
    const rules: Binding[] =
      p.Kind === "header"
        ? [[variant, "strokeTopWeight", ...s("stroke/1")], [variant, "strokeBottomWeight", ...s("stroke/1")]]
        : p.Kind === "row"
          ? [[variant, "strokeBottomWeight", ...s("stroke/1")]]
          : [];
    const cells: Binding[] = [];
    for (const cell of ORDER_ROW_CELLS) cells.push([at(cell), "paddingLeft", ...d("row/cell-padding-x")], [at(cell), "paddingRight", ...d("row/cell-padding-x")]);
    return [[variant, "height", ...d(height ?? "row/nested-height")], ...rules, ...cells];
  }
  // The shell (row 4): every size its own Size or Spacing step, nothing bound to a Density variable.
  const nav = (path: string) => layerAt(variant, path.split(" › "));
  if (setName === "Navigation/Page title") return [[nav("Mode"), "itemSpacing", ...sp("space/8")]];
  if (setName === "Navigation/Header link") {
    return [
      [variant, "itemSpacing", ...sp("space/4")],
      [variant, "paddingTop", ...sp("space/4")],
      [variant, "paddingBottom", ...sp("space/4")],
      [variant, "paddingLeft", ...sp("space/8")],
      [variant, "paddingRight", ...sp("space/8")],
      [nav("Icon"), "width", ...s("size/24")],
      [nav("Icon"), "height", ...s("size/24")],
    ];
  }
  if (setName === "Navigation/Top item") {
    return [
      [variant, "height", ...s("size/40")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [nav("Content"), "itemSpacing", ...sp("space/4")],
      [nav("Content › Chevron"), "width", ...s("size/16")],
      [nav("Content › Chevron"), "height", ...s("size/16")],
      [nav("Line"), "height", ...s("stroke/2")],
    ];
  }
  if (setName === "Navigation/App header") {
    return [
      [nav("Row 1"), "height", ...s("size/64")],
      [nav("Row 1"), "paddingLeft", ...sp("space/32")],
      [nav("Row 1"), "paddingRight", ...sp("space/24")],
      [nav("Row 1 › Identity"), "itemSpacing", ...sp("space/12")],
      [nav("Row 1 › Identity › Mark"), "width", ...s("size/36")],
      [nav("Row 1 › Identity › Mark"), "height", ...s("size/36")],
      [nav("Row 1 › Identity › Divider"), "width", ...s("stroke/1")],
      [nav("Row 1 › Identity › Divider"), "height", ...s("size/24")],
      [nav("Rule"), "height", ...s("stroke/1")],
      [nav("Row 2"), "height", ...s("size/40")],
      [nav("Row 2"), "paddingLeft", ...sp("space/16")],
      [nav("Row 2"), "paddingRight", ...sp("space/16")],
    ];
  }
  if (setName === "Navigation/Section tab") {
    return [
      [variant, "height", ...s("size/48")],
      [variant, "paddingLeft", ...sp("space/12")],
      [variant, "paddingRight", ...sp("space/12")],
      [nav("Line"), "height", ...s("stroke/2")],
    ];
  }
  if (setName === "Navigation/Section tabs") {
    return [
      [nav("Tabs"), "height", ...s("size/48")],
      [nav("Tabs"), "paddingLeft", ...sp("space/20")],
      [nav("Tabs"), "paddingRight", ...sp("space/20")],
      [nav("Rule"), "height", ...s("stroke/1")],
    ];
  }
  if (setName === "Data/Account card") {
    return [
      [variant, "width", ...s("size/320")],
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/16")],
      [variant, "paddingRight", ...sp("space/16")],
      [variant, "itemSpacing", ...sp("space/8")],
      [variant, "strokeTopWeight", ...s("stroke/1")],
      [nav("Texts"), "itemSpacing", ...sp("space/8")],
      [nav("Texts › Words"), "itemSpacing", ...sp("space/4")],
      [nav("Texts › Words › Line"), "itemSpacing", ...sp("space/16")],
      [nav("Chevron"), "width", ...s("size/16")],
      [nav("Chevron"), "height", ...s("size/16")],
    ];
  }
  if (setName === "Navigation/Bottom navigation") {
    const each: Binding[] = [];
    for (let n = 1; n <= 5; n++) {
      each.push(
        [nav(`Item ${n} › Bar`), "height", ...s("stroke/accent")],
        [nav(`Item ${n} › Content`), "itemSpacing", ...sp("space/4")],
        [nav(`Item ${n} › Content › Icon`), "width", ...s("size/24")],
        [nav(`Item ${n} › Content › Icon`), "height", ...s("size/24")]
      );
    }
    return [[variant, "width", ...s("size/320")], [variant, "minHeight", ...s("size/64")], [variant, "strokeTopWeight", ...s("stroke/1")], ...each];
  }
  if (setName === "Navigation/Screen header") {
    const main = p.Kind === "main";
    const button = main ? "Messages" : "Back";
    return [
      [variant, "width", ...s("size/320")],
      [variant, "minHeight", ...s("size/64")],
      [variant, "paddingTop", ...sp("space/8")],
      [variant, "paddingBottom", ...sp("space/8")],
      [variant, "paddingLeft", ...sp(main ? "space/16" : "space/4")],
      [variant, "paddingRight", ...sp(main ? "space/8" : "space/16")],
      [variant, "itemSpacing", ...sp(main ? "space/12" : "space/4")],
      [nav(button), "width", ...s("size/48")],
      [nav(button), "height", ...s("size/48")],
      [nav(`${button} › Icon`), "width", ...s("size/24")],
      [nav(`${button} › Icon`), "height", ...s("size/24")],
      ...(main
        ? ([
            [nav("Mark"), "width", ...s("size/32")],
            [nav("Mark"), "height", ...s("size/32")],
            [nav("Mark"), "strokeTopWeight", ...s("stroke/control")],
            [nav("Messages › Count"), "minWidth", ...s("size/16")],
            [nav("Messages › Count"), "paddingLeft", ...sp("space/4")],
            [nav("Messages › Count"), "paddingRight", ...sp("space/4")],
          ] as Binding[])
        : []),
    ];
  }
  if (setName === "Data/Account group") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    return [
      [variant, "strokeTopWeight", ...s("stroke/1")],
      [variant, "strokeBottomWeight", ...s("stroke/1")],
      [variant, "strokeLeftWeight", ...s("stroke/1")],
      [variant, "strokeRightWeight", ...s("stroke/1")],
      [at("Band"), "height", ...d("row/height")],
      [at("Band"), "paddingLeft", ...d("row/details-padding-x")],
      [at("Band"), "paddingRight", ...d("row/details-padding-x")],
      [at("Band"), "itemSpacing", ...sp("space/16")],
      [at("Band › Identity"), "itemSpacing", ...sp("space/8")],
      [at("Band › Identity › Account"), "itemSpacing", ...sp("space/4")],
      [at("Band › Summary"), "itemSpacing", ...sp("space/16")],
      [at("Band › Summary › End"), "itemSpacing", ...sp("space/12")],
      [at("Band › Summary › End › Chevron"), "width", ...s("size/24")],
      [at("Band › Summary › End › Chevron"), "height", ...s("size/24")],
      [at("Band › Summary › End › Chevron › Icon"), "width", ...s("size/16")],
      [at("Band › Summary › End › Chevron › Icon"), "height", ...s("size/16")],
    ];
  }
  if (setName === "Data/Order entry") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const pairs: Binding[] = [];
    for (const pair of ["Sale › Total sold", "Sale › Net taxable gain", "Tax › Est net tax", "Tax › Rate"]) pairs.push([at(`Totals › ${pair}`), "itemSpacing", ...sp("space/4")]);
    return [
      [at("Header"), "itemSpacing", ...sp("space/8")],
      [at("Header"), "paddingBottom", ...sp("space/8")],
      [at("Header › Identity › Number"), "itemSpacing", ...sp("space/4")],
      [at("Totals"), "minHeight", ...d("row/totals-height")],
      [at("Totals"), "itemSpacing", ...sp("space/16")],
      [at("Totals"), "strokeTopWeight", ...s("stroke/1")],
      [at("Totals › Sale"), "itemSpacing", ...sp("space/16")],
      [at("Totals › Tax"), "itemSpacing", ...sp("space/16")],
      ...pairs,
      [at("Settlement"), "paddingTop", ...sp("space/8")],
    ];
  }
  if (setName === "Data/Scenario card") {
    const at = (path: string) => layerAt(variant, path.split(" › "));
    const slot = variant.findChild((n) => n.name === "Funds") as FrameNode | null;
    const rows: Binding[] = [];
    for (const row of (slot?.children ?? []) as SceneNode[]) rows.push([row, "height", ...d("row/nested-height")]);
    for (const path of ["Fund columns", "Tax summary › Title", "Asset mix › Title", "Asset mix › Table › Columns"]) rows.push([at(path), "height", ...d("row/details-height")]);
    for (const [label] of CARD_SUMMARY_LINES) rows.push([at(`Tax summary › ${label}`), "height", ...d("row/details-height")]);
    for (const row of CARD_MIX_ROWS) rows.push([at(`Asset mix › Table › ${row}`), "height", ...d("row/details-height")]);
    const sides = (node: SceneNode | null, token: string): Binding[] => [[node, "paddingLeft", ...sp(token)], [node, "paddingRight", ...sp(token)]];
    // The mix headings' legend dots (size/8), each space/4 before its words.
    for (const c of CARD_MIX_COLUMNS) {
      rows.push([at(`Asset mix › Table › Columns › ${c}`), "itemSpacing", ...sp("space/4")]);
      rows.push([at(`Asset mix › Table › Columns › ${c} › Dot`), "width", ...s("size/8")], [at(`Asset mix › Table › Columns › ${c} › Dot`), "height", ...s("size/8")]);
    }
    return [
      [variant, "width", ...s("size/448")],
      [at("Header"), "height", ...d("row/nested-height")],
      ...sides(at("Header"), "space/16"),
      [at("Header"), "itemSpacing", ...sp("space/8")],
      [at("Tax summary › Breakdown"), "height", ...s("size/16")],
      ...sides(at("Fund columns"), "space/16"),
      ...sides(slot, "space/16"),
      ...sides(at("Tax summary"), "space/16"),
      [at("Tax summary"), "paddingTop", ...sp("space/12")],
      [at("Tax summary"), "paddingBottom", ...sp("space/12")],
      ...sides(at("Asset mix"), "space/16"),
      [at("Asset mix"), "itemSpacing", ...sp("space/8")],
      ...sides(at("Narrative"), "space/16"),
      [at("Actions"), "paddingTop", ...sp("space/16")],
      [at("Actions"), "itemSpacing", ...sp("space/8")],
      ...rows,
    ];
  }
  if (setName === "Data/Summary banner") {
    const columns = variant.children.filter((n) => n.type === "FRAME") as FrameNode[];
    const each: Binding[] = [];
    for (const c of columns) {
      const value = c.findChild((n) => n.name === "Value");
      const detail = c.findChild((n) => n.name === "Detail");
      each.push(
        [c, "paddingLeft", ...sp("space/12")],
        [c, "paddingRight", ...sp("space/12")],
        [c, "itemSpacing", ...sp("space/4")],
        [value, "height", ...s("size/32")],
        [detail, "height", ...s("size/16")]
      );
    }
    return [
      [variant, "paddingTop", ...sp("space/16")],
      [variant, "paddingBottom", ...sp("space/16")],
      [variant, "paddingLeft", ...sp("space/24")],
      [variant, "paddingRight", ...sp("space/24")],
      ...each,
    ];
  }
  const field = variant.findChild((n) => n.type === "FRAME" && n.name === "Field");
  // Amount input's lg, the touch size: the same in both densities, at least 48 tall.
  if (p.Size === "lg") {
    return [
      [variant, "width", ...s("size/320")],
      [field, "minHeight", ...s("size/48")],
      [field, "paddingLeft", ...sp("space/12")],
      [field, "paddingRight", ...sp("space/12")],
      [variant, "itemSpacing", ...d("field/gap")],
    ];
  }
  return [
    [field, "height", ...d(md ? "control/height" : "field/height-sm")],
    [field, "paddingLeft", ...d("field/padding-x")],
    [field, "paddingRight", ...d("field/padding-x")],
    [variant, "itemSpacing", ...d("field/gap")],
  ];
}

/** The Fund row's cells, left to right (written here, not read from the spec). */
const FUND_ROW_CELLS = [
  "Fund", "Position", "Sell amount", "Sell all shares", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact", "Action",
];

/** The Fund row's cells that hold a value, in a content row, by Mode (Action never has one). */
const FUND_ROW_VALUES: Record<string, string[]> = {
  automated: ["Fund", "Position", "Sell amount", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact"],
  active: ["Fund", "Position", "Sell amount", "Sell all shares", "Cost basis", "Short term gains", "Long term gains", "Tax", "Impact"],
  inactive: ["Fund", "Position"],
};

/** The Order fund row's cells, left to right, their widths (none: fills the rest) and headings (written here). */
const ORDER_ROW_CELLS = ["Fund", "Method", "Amount", "Gain loss", "Est tax"];
const ORDER_ROW_WIDTHS: Record<string, number> = { Method: 120, Amount: 128, "Gain loss": 168, "Est tax": 112 };
const ORDER_ROW_HEADINGS: Record<string, string> = { Fund: "Fund", Method: "Method", Amount: "Amount", "Gain loss": "Gain/loss", "Est tax": "Est. tax" };
/** Each kind's height (a Density variable), fill and rule: [fill, rule, sides]. */
const ORDER_ROW_HEIGHTS: Record<string, string> = { header: "row/header-height", row: "row/nested-height", total: "row/totals-height" };
const ORDER_ROW_LOOK: Record<string, [string | null, string | null, string]> = {
  header: ["surface/subtle", "border/default", "top,bottom"],
  row: [null, "border/subtle", "bottom"],
  total: ["surface/muted", null, ""],
};

/** The lot table's cells, left to right, in the Lot detail header and the Lot detail row (written here, not read from the spec). */
const LOT_CELLS = ["Shares to sell", "Shares owned", "Total cost", "Est gain loss", "Per share", "Est proceeds", "Date acquired"];

/** Components that are the same in both densities: nothing in them may be bound to a Density variable. */
const SAME_IN_BOTH_DENSITIES = [
  "Controls/Checkbox", "Controls/Link", "Controls/Radio", "Data/Badge", "Data/Figure", "Data/Summary banner", "Data/Allocation stacked bar",
  "Overlay/Popover", "Controls/Segmented control", "Controls/Kebab menu", "Data/Expandable detail", "Data/Processing timeline",
  "Navigation/Page title", "Navigation/Header link", "Navigation/Top item", "Navigation/App header", "Navigation/Section tab",
  "Navigation/Section tabs", "Data/Value row", "Data/Disclosure", "Navigation/Screen header",
  "Navigation/Bottom navigation", "Data/Account card",
];

function sizeProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const densityIds = new Set<string>();
  const densityCollection = density(k, "field/gap").variableCollectionId;
  for (const variable of k.vars.values()) if (variable.variableCollectionId === densityCollection) densityIds.add(variable.id);
  for (const variant of variantsOf(set)) {
    for (const [node, field, variable, label] of sizeBindings(set.name, variant)) {
      if (!node) {
        problems.push(`${set.name} / ${variant.name}: a layer is missing for ${field} (${label})`);
        continue;
      }
      if (boundId(node, field) !== variable.id) problems.push(`${where(set, variant, node)}: ${field} isn't bound to ${label}`);
    }
    if (SAME_IN_BOTH_DENSITIES.indexOf(set.name) < 0) continue;
    for (const node of [variant as SceneNode, ...variant.findAll()]) {
      const bound = Object.entries((node as Bound).boundVariables ?? {}).filter(([, a]) => densityIds.has((a as VariableAlias | undefined)?.id ?? ""));
      for (const [field] of bound) problems.push(`${where(set, variant, node)}: ${field} is bound to a Density variable; this component is the same in both densities`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 5. The Fund row's Sell amount

/** Each Sell amount layer of an active Fund row: its path, whether it shows by default, and the boolean that shows it. */
const SELL_AMOUNT_ACTIVE: [string[], boolean, string | null][] = [
  [["Main row", "Sell amount", "Label"], true, null],
  [["Main row", "Sell amount", "Content", "Value"], false, "Show read-only amount"],
  [["Main row", "Sell amount", "Content", "Amount input"], true, "Show sell amount input"],
];

/** Each Shares to sell layer of a Lot detail row, the same way. */
const SHARES_TO_SELL: [string[], boolean, string | null][] = [
  [["Main row", "Shares to sell", "Content", "Amount input"], true, "Show shares input"],
  [["Main row", "Shares to sell", "Content", "Checkbox"], true, "Show shares input"],
  [["Main row", "Shares to sell", "Content", "Read-only shares"], false, "Show read-only shares"],
];

/** Problems with layers shown by booleans: each layer's boolean and whether it shows by default. */
function shownByProblems(
  set: ComponentNode | ComponentSetNode,
  layers: [string[], boolean, string | null][],
  applies: (props: Record<string, string>) => boolean = () => true
): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    if (!applies(propsOf(variant))) continue;
    for (const [path, shown, boolean] of layers) {
      const node = layerAt(variant, path);
      if (!node) {
        problems.push(`${set.name} / ${variant.name}: no "${path.join(" › ")}"`);
        continue;
      }
      const key = node.componentPropertyReferences?.visible;
      const by = key ? key.split("#")[0] : null;
      if (by !== boolean) problems.push(`${where(set, variant, node)}: shown by ${by ?? "no property"}, not by ${boolean ?? "no property (always shown)"}`);
      if (node.visible !== shown) problems.push(`${where(set, variant, node)}: ${node.visible ? "shown" : "hidden"} by default, not ${shown ? "shown" : "hidden"}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 6. The Fund table header

/** The variable a node's first fill (or stroke) is bound to. */
const paintVar = (paints: ReadonlyArray<Paint> | PluginAPI["mixed"] | undefined): string | undefined =>
  Array.isArray(paints) && paints[0]?.type === "SOLID" ? (paints[0] as SolidPaint).boundVariables?.color?.id : undefined;

/**
 * Another published component or set on the same page, by name (each component has its own section on its category's
 * page, so the Fund row and its header, or the lot table's header and totals, are in sections side by side).
 */
function sibling(set: BaseNode, name: string): ComponentNode | ComponentSetNode | undefined {
  let page: BaseNode | null = set;
  while (page && page.type !== "PAGE") page = page.parent;
  if (!page) return undefined;
  return (page as PageNode).findOne(
    (n) => n.name === name && (n.type === "COMPONENT_SET" || (n.type === "COMPONENT" && n.parent?.type !== "COMPONENT_SET"))
  ) as ComponentNode | ComponentSetNode | null ?? undefined;
}

function headerProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const fundRow = sibling(set, "Data/Fund row");
  const rowMain = fundRow ? (variantsOf(fundRow)[0].findChild((n) => n.name === "Main row") as FrameNode | null) : null;
  if (!rowMain) problems.push(`${set.name}: no Fund row on its page to compare the columns with`);
  for (const variant of variantsOf(set)) {
    if (paintVar(variant.fills) !== color(k, "surface/subtle").id) problems.push(`${set.name}: its fill isn't surface/subtle`);
    if (paintVar(variant.strokes) !== color(k, "border/default").id) problems.push(`${set.name}: its line isn't border/default`);
    const weights = [variant.strokeTopWeight, variant.strokeRightWeight, variant.strokeBottomWeight, variant.strokeLeftWeight];
    if (weights.join(",") !== "1,0,1,0") problems.push(`${set.name}: its lines are ${weights.join(" / ")} (top / right / bottom / left), not 1 / 0 / 1 / 0`);
    for (const name of FUND_ROW_CELLS) {
      const cell = variant.findChild((n) => n.type === "FRAME" && n.name === name) as FrameNode | null;
      if (!cell) {
        problems.push(`${set.name}: no "${name}" cell`);
        continue;
      }
      const label = cell.findChild((n) => n.type === "TEXT" && n.name === "Label");
      const headed = name === "Fund" || name === "Position";
      if (!!label !== headed) problems.push(`${where(set, variant, cell)}: ${headed ? "has no heading" : "has a heading; only Fund and Position do"}`);
      const rowCell = rowMain?.findChild((n) => n.name === name);
      if (rowCell && Math.abs(rowCell.width - cell.width) > 0.01) problems.push(`${where(set, variant, cell)}: ${cell.width} wide, the Fund row's ${rowCell.width}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 7. Lot detail totals

/** The gain or loss total's color by Direction (written here, not read from the spec). */
const TOTALS_INK: Record<string, string> = { none: "text/primary", gain: "finance/gain", loss: "finance/loss" };

function totalsProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const header = sibling(set, "Data/Lot detail header");
  if (!header) problems.push(`${set.name}: no Lot detail header on its page to compare the columns with`);
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    for (const name of LOT_CELLS) {
      const cell = layerAt(variant, ["Totals", name]);
      const head = header ? variantsOf(header)[0].findChild((n) => n.name === name) : null;
      if (!cell) problems.push(`${set.name} / ${variant.name}: no "Totals › ${name}" cell`);
      else if (head && Math.abs(head.width - cell.width) > 0.01) problems.push(`${where(set, variant, cell)}: ${cell.width} wide, the Lot detail header's ${head.width}`);
    }
    const arrow = layerAt(variant, ["Totals", "Est gain loss", "Value", "Arrow"]);
    const glyph = arrow && "children" in arrow ? (arrow as FrameNode).findChild((n) => n.name === "Glyph") : null;
    const text = layerAt(variant, ["Totals", "Est gain loss", "Value", "Text"]);
    const ink = color(k, TOTALS_INK[p.Direction]).id;
    if (!arrow || arrow.visible !== (p.Direction !== "none")) problems.push(`${set.name} / ${variant.name}: the arrow is ${arrow?.visible ? "shown" : "hidden"}; it shows in gain and loss only`);
    if (!glyph || paintVar((glyph as GeometryMixin).fills) !== ink) problems.push(`${set.name} / ${variant.name}: the arrow isn't ${TOTALS_INK[p.Direction]}`);
    if (!text || paintVar((text as TextNode).fills) !== ink) problems.push(`${set.name} / ${variant.name}: the total gain or loss isn't ${TOTALS_INK[p.Direction]}`);
    const shares = layerAt(variant, ["Totals", "Shares to sell"]) as FrameNode | null;
    const value = layerAt(variant, ["Totals", "Shares to sell", "Value"]) as TextNode | null;
    if (!shares || shares.counterAxisAlignItems !== "MIN" || !value || value.textAlignHorizontal !== "LEFT") {
      problems.push(`${set.name} / ${variant.name}: the total shares aren't left-aligned under their label`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 8. Notice

/** Each tone's surface, glyph and icon color (written here, not read from the spec). */
const NOTICE_LOOK: Record<string, { fill: string; glyph: keyof typeof GLYPHS; ink: string; border?: string }> = {
  warning: { fill: "status/warning-surface", glyph: "warning", ink: "status/warning-icon" },
  neutral: { fill: "status/neutral-surface", glyph: "info", ink: "status/neutral-icon", border: "border/subtle" },
  success: { fill: "status/info-surface", glyph: "success", ink: "status/success-icon", border: "status/success-border" },
};

async function noticeProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const look = NOTICE_LOOK[p.Tone];
    const at = `${set.name} / ${variant.name}`;
    if (!look) {
      problems.push(`${at}: no look for Tone ${p.Tone}`);
      continue;
    }
    if (paintVar(variant.fills) !== color(k, look.fill).id) problems.push(`${at}: its fill isn't ${look.fill}`);
    const glyph = layerAt(variant, ["Icon", "Glyph"]) as FrameNode | null;
    if (!glyph || glyph.getPluginData("svg").indexOf(GLYPHS[look.glyph]) < 0) problems.push(`${at}: the icon isn't the ${look.glyph} glyph`);
    const shape = glyph?.findChild((n) => n.name === "Glyph") as VectorNode | null;
    if (!shape || paintVar(shape.fills) !== color(k, look.ink).id) problems.push(`${at}: the icon isn't ${look.ink}`);
    const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent") as FrameNode | null;
    if (p.Tone === "warning") {
      if (!bar || paintVar(bar.strokes) !== color(k, "status/warning-accent").id) problems.push(`${at}: no status/warning-accent bar`);
      if (variant.strokes.length) problems.push(`${at}: has a stroke; the warning tone has the bar only`);
    } else {
      if (bar) problems.push(`${at}: has a bar; only the warning tone has one`);
      const weights = [variant.strokeTopWeight, variant.strokeRightWeight, variant.strokeBottomWeight, variant.strokeLeftWeight];
      const border = look.border ?? "border/subtle";
      if (paintVar(variant.strokes) !== color(k, border).id || weights.join(",") !== "1,1,1,1") problems.push(`${at}: its border isn't a 1px ${border} stroke on every side`);
    }
    if (variant.strokesIncludedInLayout) problems.push(`${at}: its border counts in the layout (the notice would grow by 2)`);
    const action = layerAt(variant, ["Action"]) as FrameNode | null;
    const line = layerAt(variant, ["Action", "Line"]) as FrameNode | null;
    // The link sits on the first line of text: the action is one line tall (20) at the top, so it sets no height.
    if (!action || action.layoutMode !== "VERTICAL" || action.layoutSizingVertical !== "HUG" || action.layoutSizingHorizontal !== "HUG" || action.primaryAxisAlignItems !== "MIN" || action.counterAxisAlignItems !== "CENTER") {
      problems.push(`${at}: the action isn't a vertical frame hugging its line at the top (the link would leave the first line)`);
    }
    if (!line || Math.abs(line.height - 16) > 0.01 || line.layoutSizingVertical !== "FIXED" || line.layoutSizingHorizontal !== "HUG" || line.counterAxisAlignItems !== "CENTER") {
      problems.push(`${at}: the action's line isn't 16 tall, fixed, hugging its width and centering the link (the link would set the notice's height or leave the first line)`);
    }
    const button = layerAt(variant, ["Action", "Line", "Button"]) as InstanceNode | null;
    const main = button?.type === "INSTANCE" ? await mainOf(button) : null;
    if (!button || button.type !== "INSTANCE" || !button.isExposedInstance) problems.push(`${at}: the action isn't an exposed Button instance`);
    else if (typeof main === "string") problems.push(`${at}: the action's Button: ${main}`);
    else if (main?.parent?.name !== "Controls/Button" || main.name.indexOf("Kind=link") < 0 || main.name.indexOf("Size=sm") < 0) problems.push(`${at}: the action isn't a link sm Button`);
    if (action?.componentPropertyReferences?.visible?.split("#")[0] !== "Show action") problems.push(`${at}: the action isn't shown by Show action`);
    const title = layerAt(variant, ["Text", "Title"]);
    if (title?.componentPropertyReferences?.visible?.split("#")[0] !== "Show title") problems.push(`${at}: the title isn't shown by Show title`);
  }
  return problems;
}

// ---------------------------------------------------------------- 9. Figure, and the Fund row's Figures

/** A Figure's color by Direction (written here, not read from the spec). */
const FIGURE_INK: Record<string, string> = {
  none: "text/primary", gain: "finance/gain", loss: "finance/loss", toward: "finance/toward", away: "finance/away",
};

function figureProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const value = variant.findChild((n) => n.type === "TEXT" && n.name === "Value") as TextNode | null;
    if (!value || paintVar(value.fills) !== color(k, FIGURE_INK[p.Direction]).id) {
      problems.push(`${set.name} / ${variant.name}: the value isn't ${FIGURE_INK[p.Direction]}`);
    }
  }
  return problems;
}

/** The Fund row's cells that hold a Figure, and its Size (written here, not read from the spec). */
const FUND_ROW_FIGURES: Record<string, string> = { "Short term gains": "medium", "Long term gains": "medium", Impact: "small" };

async function fundRowFigureProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const problems: string[] = [];
  if (set.type === "COMPONENT_SET") {
    for (const key of Object.keys(set.componentPropertyDefinitions)) {
      const name = key.split("#")[0];
      if (["Est short term gains", "Est long term gains", "Impact"].indexOf(name) >= 0) problems.push(`${set.name}: still has the text property ${name}; it is the Figure's Value`);
    }
  }
  for (const variant of variantsOf(set)) {
    if (propsOf(variant).Mode === "inactive") continue;
    for (const [cell, size] of Object.entries(FUND_ROW_FIGURES)) {
      const figure = layerAt(variant, ["Main row", cell, "Content", "Value"]) as InstanceNode | null;
      const main = figure?.type === "INSTANCE" ? await mainOf(figure) : null;
      if (!figure || figure.type !== "INSTANCE" || !figure.isExposedInstance) problems.push(`${set.name} / ${variant.name}: ${cell}'s value isn't an exposed Figure instance`);
      else if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${cell}'s value: ${main}`);
      else if (main?.parent?.name !== "Data/Figure" || main.name.indexOf(`Size=${size}`) < 0) problems.push(`${set.name} / ${variant.name}: ${cell}'s value isn't a ${size} Figure`);
    }
  }
  return problems;
}

/** The Fund row's symbol, in every row: drawn as Link md in text/link (its style is row 2's), still referenced by Symbol. */
function fundRowSymbolProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const symbol = layerAt(variant, ["Main row", "Fund", "Content", "Symbol"]) as TextNode | null;
    if (!symbol || symbol.type !== "TEXT") problems.push(`${set.name} / ${variant.name}: no Symbol text in the fund cell`);
    else {
      if (paintVar(symbol.fills) !== color(k, "text/link").id) problems.push(`${set.name} / ${variant.name}: the symbol isn't text/link (drawn as Link md)`);
      if (symbol.componentPropertyReferences?.characters?.split("#")[0] !== "Symbol") problems.push(`${set.name} / ${variant.name}: the symbol isn't referenced by Symbol`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 10. Summary banner

/** Each account type's columns and labels (written here, not read from definitions/banner.ts). */
const BANNER: Record<string, [string, string][]> = {
  taxable: [["Sale total", "Sale total"], ["Tax rate", "Tax bracket"], ["YTD realized", "YTD realized"], ["Short term gains", "Est. ST gains"], ["Long term gains", "Est. LT gains"], ["Tax", "Est. net tax"], ["Impact", "Impact"]],
  "traditional IRA": [["Sale total", "Sale total"], ["Tax rate", "Ordinary income rate"], ["Gain loss", "Est. gain/loss (no tax impact)"], ["Tax", "Est. ordinary income tax"], ["Penalty", "Early withdrawal penalty"], ["Impact", "Impact"]],
  "Roth IRA": [["Sale total", "Sale total"], ["Tax rate", "Tax status"], ["Gain loss", "Est. gain/loss (no tax impact)"], ["Tax", "Est. net tax"], ["Penalty", "Early withdrawal penalty"], ["Impact", "Impact"]],
};

async function bannerProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const figureAt = async (variant: ComponentNode, path: string[], size: string) => {
    const f = layerAt(variant, path) as InstanceNode | null;
    const main = f?.type === "INSTANCE" ? await mainOf(f) : null;
    if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")}: ${main}`);
    else if (!f || f.type !== "INSTANCE" || !f.isExposedInstance || main?.parent?.name !== "Data/Figure" || main.name.indexOf(`Size=${size}`) < 0) {
      problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't an exposed ${size} Figure`);
    }
  };
  const linkAt = async (variant: ComponentNode, path: string[]) => {
    const l = layerAt(variant, path) as InstanceNode | null;
    const main = l?.type === "INSTANCE" ? await mainOf(l) : null;
    if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")}: ${main}`);
    else if (!l || l.type !== "INSTANCE" || main?.parent?.name !== "Controls/Link" || main.name.indexOf("Size=sm") < 0) {
      problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't a Link (sm) instance`);
    }
  };
  const shownBy = (variant: ComponentNode, path: string[], prop: string) => {
    const node = layerAt(variant, path);
    if (!node) problems.push(`${set.name} / ${variant.name}: no ${path.join(" › ")}`);
    else if (node.componentPropertyReferences?.visible?.split("#")[0] !== prop) problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't shown by ${prop}`);
  };
  // Breakdown and Why?: closed Expandable detail instances, exposed, with their words.
  const detailAt = async (variant: ComponentNode, path: string[], words: string) => {
    const d = layerAt(variant, path) as InstanceNode | null;
    const main = d?.type === "INSTANCE" ? await mainOf(d) : null;
    if (typeof main === "string") problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")}: ${main}`);
    else if (!d || d.type !== "INSTANCE" || !d.isExposedInstance || main?.parent?.name !== "Data/Expandable detail" || main.name.indexOf("Expanded=false") < 0) {
      problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} isn't an exposed, closed Expandable detail instance`);
    } else if (textProp(d, "Label") !== words) problems.push(`${set.name} / ${variant.name}: ${path.join(" › ")} doesn't say ${words}`);
  };
  for (const variant of variantsOf(set)) {
    const type = propsOf(variant)["Account type"];
    const at = `${set.name} / ${variant.name}`;
    const want = BANNER[type];
    const columns = variant.children.filter((n) => n.type === "FRAME") as FrameNode[];
    if (!want) {
      problems.push(`${at}: no columns for Account type ${type}`);
      continue;
    }
    if (columns.map((c) => c.name).join(",") !== want.map(([n]) => n).join(",")) problems.push(`${at}: its columns aren't ${want.map(([n]) => n).join(", ")}`);
    for (const [name, label] of want) {
      const text = layerAt(variant, [name, "Label"]) as TextNode | null;
      if (!text || text.characters !== label) problems.push(`${at}: ${name}'s label isn't "${label}"`);
    }
    if (paintVar(variant.fills) !== color(k, "status/info-surface").id) problems.push(`${at}: its fill isn't status/info-surface`);
    for (const [i, c] of columns.entries()) {
      const divider = paintVar(c.strokes) === color(k, "border/summary").id && c.strokeLeftWeight === 1 && c.strokeTopWeight === 0 && c.strokeRightWeight === 0 && c.strokeBottomWeight === 0;
      if (i === 0 && c.strokes.length) problems.push(`${at}: the first column has a divider`);
      if (i > 0 && !divider) problems.push(`${at}: ${c.name} has no 1px border/summary divider on its left`);
    }
    if (type === "taxable") {
      await figureAt(variant, ["Short term gains", "Value", "Figure"], "large");
      await figureAt(variant, ["Long term gains", "Value", "Figure"], "large");
      if (layerAt(variant, ["Penalty"])) problems.push(`${at}: a taxable account has no penalty (no Why?)`);
    } else {
      await figureAt(variant, ["Gain loss", "Value", "Figure"], "large");
      shownBy(variant, ["Penalty", "Detail", "Trigger"], "Show why");
      await detailAt(variant, ["Penalty", "Detail", "Trigger"], "Why?");
    }
    await detailAt(variant, ["Tax", "Detail", "Trigger"], "Breakdown");
    await figureAt(variant, ["Impact", "Value", "Line 1"], "small");
    await figureAt(variant, ["Impact", "Value", "Line 2"], "small");
    await linkAt(variant, ["Impact", "Detail", "Link"]);
    if (type !== "Roth IRA") await linkAt(variant, ["Tax rate", "Detail", "Link"]);
    shownBy(variant, ["Tax", "Detail", "Trigger"], "Show breakdown");
    if (type === "Roth IRA") {
      if (layerAt(variant, ["Tax rate", "Detail", "Link"])) problems.push(`${at}: a Roth IRA has no Change link`);
    } else shownBy(variant, ["Tax rate", "Detail", "Link"], "Show change");
  }
  return problems;
}

// ---------------------------------------------------------------- 12. Link instances draw no stroke

function linkStrokeProblems(): string[] {
  return PLACED["Controls/Link"]
    .filter(({ instance }) => instance.strokes.some((paint) => paint.visible !== false) && weighted(instance))
    .map(({ where }) => `Controls/Link: ${where} draws a stroke; a link has none`);
}

// ---------------------------------------------------------------- 13. What Radio instances draw

/** The ring's color by Checked and State; focus as default (written here, not read from the spec). */
const RADIO_RING: Record<string, Record<string, string>> = {
  false: { default: "border/strong", hover: "border/strong", focus: "border/strong", disabled: "border/disabled" },
  true: { default: "accent/default", hover: "accent/hover", focus: "accent/default", disabled: "border/disabled" },
};

/** An lg Radio's card: its fill, its edge and the edge's width, by Checked and State; focus as default (written here, not read from the spec). */
const RADIO_CARD: Record<string, Record<string, [string, string, string]>> = {
  false: {
    default: ["surface/raised", "border/strong", "stroke/1"], hover: ["surface/hover", "border/strong", "stroke/1"],
    focus: ["surface/raised", "border/strong", "stroke/1"], disabled: ["surface/raised", "border/disabled", "stroke/1"],
  },
  true: {
    default: ["surface/selected", "accent/default", "stroke/2"], hover: ["surface/selected", "accent/default", "stroke/2"],
    focus: ["surface/selected", "accent/default", "stroke/2"], disabled: ["surface/raised", "border/disabled", "stroke/2"],
  },
};

function radioProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const { where, instance, props } of PLACED["Controls/Radio"]) {
    const ring = RADIO_RING[props.Checked]?.[props.State];
    const circle = layerAt(instance, props.Size === "lg" ? ["Header", "Circle"] : ["Circle"]) as FrameNode | null;
    if (props.Size === "lg") {
      const [fill, edge, width] = RADIO_CARD[props.Checked]?.[props.State] ?? [];
      const wide = !!width && ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"].every((f) => boundId(instance, f) === size(k, width).id);
      if (!fill || !edge || paintVar(instance.fills) !== color(k, fill).id || paintVar(instance.strokes) !== color(k, edge).id || !wide) {
        problems.push(`Controls/Radio: ${where}: its card isn't ${fill} with a ${width} ${edge} edge`);
      }
      if (layerAt(instance, ["Content"])?.type !== "SLOT") problems.push(`Controls/Radio: ${where}: its card has no Content slot`);
    }
    if (!ring || !circle) {
      problems.push(`Controls/Radio: ${where}: no circle to read`);
      continue;
    }
    // The ring's width as its binding says (stroke/2 on every side): a bound width always draws its variable's value.
    const two = ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"].every((f) => boundId(circle, f) === size(k, "stroke/2").id);
    if (paintVar(circle.strokes) !== color(k, ring).id || !two) problems.push(`Controls/Radio: ${where}: its ring isn't 2px (stroke/2) ${ring}`);
    const dot = circle.findChild((n) => n.type === "FRAME" && n.name === "Dot") as FrameNode | null;
    const shown = !!dot && dot.visible;
    if (props.Checked === "true" && (!dot || !shown || paintVar(dot.fills) !== color(k, ring).id)) problems.push(`Controls/Radio: ${where}: checked, but no ${ring} dot`);
    if (props.Checked !== "true" && shown) problems.push(`Controls/Radio: ${where}: unchecked, but it draws a dot`);
  }
  if (!PLACED["Controls/Radio"].some((r) => r.props.Checked === "true") || !PLACED["Controls/Radio"].some((r) => r.props.Checked === "false")) {
    problems.push("Controls/Radio: no checked and unchecked instances on any page to read");
  }
  return problems;
}

// ---------------------------------------------------------------- 14. What Allocation stacked bar instances draw

/** The segments in order with their colors, current or after and target (written here, not read from the spec). */
const BAR_SEGMENTS: [string, string, string][] = [
  ["Stocks", "chart/equity", "chart/equity-target"],
  ["Bonds", "chart/bonds", "chart/bonds-target"],
  ["Reserves", "chart/reserves", "chart/reserves-target"],
];

function barProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const pictures = allocationPictures() as Record<string, Record<string, { share: number; label: string }>>;
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Allocation stacked bar"]) {
    const at = `Data/Allocation stacked bar: ${where}`;
    const picture = pictures[props.Kind];
    const track = layerAt(instance, ["Row", "Track"]) as FrameNode | null;
    if (!picture || !track || track.type !== "FRAME") {
      problems.push(`${at}: no track to read`);
      continue;
    }
    seen.add(props.Kind);
    if (Math.abs(track.width - 320) > 0.05) problems.push(`${at}: its track is ${track.width} wide, not 320`);
    if (Array.isArray(track.fills) && track.fills.some((f: Paint) => f.visible !== false)) problems.push(`${at}: its track has a fill; the surface shows between the segments`);
    if (boundId(track, "itemSpacing") !== space(k, "space/2").id) problems.push(`${at}: its segments aren't 2px apart (space/2)`);
    const segments = track.children.filter((n) => n.type === "FRAME") as FrameNode[];
    if (segments.map((n) => n.name).join(",") !== BAR_SEGMENTS.map(([n]) => n).join(",")) {
      problems.push(`${at}: its segments aren't Stocks, Bonds, Reserves`);
      continue;
    }
    // Each segment's width: its share of the 316 between the two gaps, to a tenth, the last the rest.
    const room = 320 - 2 * 2;
    const want = BAR_SEGMENTS.slice(0, 2).map(([n]) => Math.round((picture[n].share / 100) * room * 10) / 10);
    want.push(Math.round((room - want[0] - want[1]) * 10) / 10);
    for (const [i, [name, solid, light]] of BAR_SEGMENTS.entries()) {
      const segment = segments[i];
      if (Math.abs(segment.width - want[i]) > 0.05) problems.push(`${at}: ${name} is ${segment.width} wide, not ${want[i]} (its share of the ${props.Kind} mix)`);
      const fill = props.Kind === "target" ? light : solid;
      if (paintVar(segment.fills) !== color(k, fill).id) problems.push(`${at}: ${name} isn't ${fill}`);
      const value = segment.findChild((n) => n.type === "TEXT" && n.name === "Value") as TextNode | null;
      const ink = props.Kind === "target" ? "chart/label-target" : "chart/label";
      if (props.Size === "md" && picture[name].share >= 8) {
        if (!value || value.characters !== picture[name].label) problems.push(`${at}: ${name}'s label isn't ${picture[name].label}`);
        else if (paintVar(value.fills) !== color(k, ink).id) problems.push(`${at}: ${name}'s label isn't ${ink}`);
      } else if (value) problems.push(`${at}: ${name} has a label; ${props.Size === "sm" ? "sm has none" : "it is under 8%"}`);
    }
  }
  for (const kind of ["current", "target", "after"]) if (!seen.has(kind)) problems.push(`Data/Allocation stacked bar: no ${kind} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 15. What Popover instances draw

type BoundEffect = Effect & { boundVariables?: Record<string, VariableAlias | undefined> };

/** A variable among the build's, by id. */
const varById = (k: Kit, id: string): Variable | undefined => {
  for (const v of k.vars.values()) if (v.id === id) return v;
  return undefined;
};

/** A variable's value in the node's modes (resolvedVariableModes; a collection not listed takes its first mode), aliases
 * followed through the build's variables. */
function valueIn(k: Kit, variable: Variable, modes: Record<string, string>, depth = 0): VariableValue | undefined {
  const mode = modes[variable.variableCollectionId] ?? Object.keys(variable.valuesByMode)[0];
  const value = variable.valuesByMode[mode] ?? Object.values(variable.valuesByMode)[0];
  if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") {
    const target = depth < 8 ? varById(k, value.id) : undefined;
    return target ? valueIn(k, target, modes, depth + 1) : undefined;
  }
  return value;
}

const near = (a: number, b: number, tolerance = 0.004) => Math.abs(a - b) <= tolerance;

/** What's wrong with a node's shadow: exactly the popover shadow, bound to its three tokens, drawn from them in its modes. */
function shadowProblems(k: Kit, node: SceneNode & BlendMixin): string[] {
  const effects = node.effects.filter((e) => e.visible !== false);
  if (effects.length !== 1 || effects[0].type !== "DROP_SHADOW") return ["it doesn't draw exactly one drop shadow"];
  const e = effects[0] as DropShadowEffect & BoundEffect;
  const problems: string[] = [];
  const want: [string, string][] = [["color", "shadow/popover"], ["offsetY", "elevation/popover-y"], ["radius", "elevation/popover-blur"]];
  for (const [field, token] of want) {
    const variable = field === "color" ? color(k, token) : size(k, token);
    if (e.boundVariables?.[field]?.id !== variable.id) problems.push(`its shadow's ${field} isn't bound to ${token}`);
  }
  if (e.offset.x !== 0 || e.spread !== 0) problems.push("its shadow has a side offset or a spread");
  const modes = ((node as unknown as { resolvedVariableModes?: Record<string, string> }).resolvedVariableModes ?? {}) as Record<string, string>;
  const c = valueIn(k, color(k, "shadow/popover"), modes) as RGBA | undefined;
  if (!c || !near(e.color.r, c.r) || !near(e.color.g, c.g) || !near(e.color.b, c.b) || !near(e.color.a, "a" in c ? c.a : 1)) {
    problems.push("its shadow's color isn't shadow/popover's in its theme");
  }
  if (e.offset.y !== valueIn(k, size(k, "elevation/popover-y"), modes)) problems.push("its shadow's offset isn't elevation/popover-y's");
  if (e.radius !== valueIn(k, size(k, "elevation/popover-blur"), modes)) problems.push("its shadow's blur isn't elevation/popover-blur's");
  return problems;
}

/** A boolean component property's value on an instance, by name ("Show accent"). */
const boolProp = (instance: InstanceNode, name: string): boolean | undefined => {
  const props = instance.componentProperties;
  const key = Object.keys(props).find((k) => k.split("#")[0] === name);
  return key === undefined ? undefined : props[key].value === true;
};

/** Whether a Popover instance is the menu of a `setName` (a Kebab menu, a Top item): its parent is a variant of that set
 *  or an instance of one. */
async function menuOf(instance: InstanceNode, setName: string): Promise<boolean> {
  const parent = instance.parent;
  if (!parent || instance.name !== "Menu") return false;
  if (parent.type === "COMPONENT") return parent.parent?.type === "COMPONENT_SET" && parent.parent.name === setName;
  if (parent.type !== "INSTANCE") return false;
  const main = await mainOf(parent);
  return typeof main !== "string" && main.parent?.name === setName;
}
const inKebabMenu = (instance: InstanceNode) => menuOf(instance, "Controls/Kebab menu");

/** Row 15: every Popover instance on any page, nested ones included (the coach mark's tips), draws the surface. */
async function popoverProblems(): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  let withAccent = 0;
  let without = 0;
  for (const { where, instance } of PLACED["Overlay/Popover"]) {
    const at = `Overlay/Popover: ${where}`;
    for (const problem of shadowProblems(k, instance)) problems.push(`${at}: ${problem}`);
    if (paintVar(instance.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    const oneEach = STROKE_WIDTHS.every((f) => boundId(instance, f) === size(k, "stroke/1").id);
    if (paintVar(instance.strokes) !== color(k, "border/subtle").id || !oneEach) problems.push(`${at}: its edge isn't a 1px (stroke/1) border/subtle stroke on every side`);
    if (RADII.some((f) => boundId(instance, f) !== space(k, "radius/md").id)) problems.push(`${at}: its corners aren't radius/md`);
    const width = (await inKebabMenu(instance)) ? "size/160" : (await menuOf(instance, "Navigation/Top item")) ? "size/200" : "size/320";
    if (boundId(instance, "width") !== size(k, width).id) problems.push(`${at}: its width isn't ${width}`);
    if (!instance.findChild((n) => n.name === "Content")) problems.push(`${at}: it has no Content slot`);
    const accent = instance.findChild((n) => n.type === "FRAME" && n.name === "Accent") as FrameNode | null;
    const shown = boolProp(instance, "Show accent");
    if (!accent) problems.push(`${at}: it has no accent bar`);
    else {
      if (accent.visible !== (shown === true)) problems.push(`${at}: its accent bar is ${accent.visible ? "shown" : "hidden"}, but Show accent is ${shown === true ? "on" : "off"}`);
      if (paintVar(accent.strokes) !== color(k, "accent/beacon").id || boundId(accent, "strokeTopWeight") !== size(k, "stroke/accent").id) {
        problems.push(`${at}: its accent bar isn't a stroke/accent accent/beacon line on its top`);
      }
    }
    if (shown) withAccent++;
    else without++;
  }
  if (!withAccent || !without) problems.push("Overlay/Popover: no instance with its accent and one without on any page to read");
  return problems;
}

// ---------------------------------------------------------------- 16. What Coach mark instances draw

/** The tip's place: its right edge on the 24px beacon's, space/8 below it (written here, not read from the spec). */
const TIP_AT = { x: 24 - 320, y: 24 + 8 };

/** Row 16: every Coach mark instance on any page draws its beacon, and its tip exactly when expanded. */
async function coachMarkProblems(): Promise<string[]> {
  const k = theKit();
  const styles = k.styles;
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Feedback/Coach mark"]) {
    const at = `Feedback/Coach mark: ${where}`;
    seen.add(props.Expanded);
    const beacon = instance.findChild((n) => n.type === "FRAME" && n.name === "Beacon") as FrameNode | null;
    const dot = beacon?.findChild((n) => n.type === "FRAME" && n.name === "Dot") as FrameNode | null;
    if (!beacon || !dot) {
      problems.push(`${at}: no beacon to read`);
      continue;
    }
    if (paintVar(dot.fills) !== color(k, "accent/beacon").id || boundId(dot, "width") !== size(k, "size/12").id) problems.push(`${at}: its dot isn't a size/12 accent/beacon dot`);
    if (boundId(beacon, "width") !== size(k, "size/24").id || boundId(beacon, "height") !== size(k, "size/24").id) problems.push(`${at}: its target isn't size/24`);
    const filled = Array.isArray(beacon.fills) && beacon.fills.some((f: Paint) => f.visible !== false);
    if (props.State === "hover" && paintVar(beacon.fills) !== color(k, "surface/hover").id) problems.push(`${at}: hovered, but its target isn't surface/hover`);
    if (props.State !== "hover" && filled) problems.push(`${at}: its target has a fill at rest`);
    if (!!beacon.findChild((n) => n.name === "Focus ring") !== (props.State === "focus")) problems.push(`${at}: its focus ring doesn't follow its State`);
    const tip = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Tip") as InstanceNode | null;
    if (props.Expanded !== "true") {
      if (tip) problems.push(`${at}: closed, but it has a tip`);
      continue;
    }
    if (!tip || !tip.visible) {
      problems.push(`${at}: expanded, but it shows no tip`);
      continue;
    }
    const main = await mainOf(tip);
    if (typeof main === "string") problems.push(`${at}: its tip: ${main}`);
    else if (!main || main.name !== "Overlay/Popover" || main.parent?.type === "COMPONENT_SET") problems.push(`${at}: its tip isn't a Popover instance`);
    if (tip.layoutPositioning !== "ABSOLUTE" || tip.x !== TIP_AT.x || tip.y !== TIP_AT.y) {
      problems.push(`${at}: its tip isn't placed below the beacon, right edges aligned (absolute at ${TIP_AT.x}, ${TIP_AT.y})`);
    }
    if (boolProp(tip, "Show accent") !== true) problems.push(`${at}: its tip doesn't show its accent`);
    const slot = tip.findChild((n) => n.name === "Content") as FrameNode | null;
    const words = slot?.findChild((n) => n.type === "TEXT" && n.name === "Tip text") as TextNode | null;
    if (!words || !words.characters) problems.push(`${at}: its tip has no words ("Tip text" in its slot)`);
    else {
      if (words.textStyleId !== styles.get("Body")?.id) problems.push(`${at}: its tip's words don't use the Body text style`);
      if (paintVar(words.fills) !== color(k, "text/primary").id) problems.push(`${at}: its tip's words aren't text/primary`);
    }
    const got = slot?.findChild((n) => n.type === "INSTANCE" && n.name === "Got it") as InstanceNode | null;
    const gotMain = got ? await mainOf(got) : null;
    const label = got ? got.componentProperties[Object.keys(got.componentProperties).find((key) => key.split("#")[0] === "Label") ?? ""]?.value : undefined;
    if (!got || typeof gotMain === "string" || gotMain?.parent?.name !== "Controls/Button" || gotMain.name.indexOf("Kind=primary") < 0 || gotMain.name.indexOf("Size=sm") < 0) {
      problems.push(`${at}: its tip's Got it isn't a primary sm Button`);
    } else {
      if (got.layoutSizingHorizontal !== "FILL") problems.push(`${at}: its tip's Got it doesn't fill the tip's width`);
      if (label !== "Got it") problems.push(`${at}: its tip's button doesn't say Got it`);
    }
  }
  if (!seen.has("true") || !seen.has("false")) problems.push("Feedback/Coach mark: no open and closed instances on any page to read");
  return problems;
}

// ---------------------------------------------------------------- 17–21: Badge, Segmented control, Kebab menu, Expandable detail, Notice, read in instances

/** A text component property's value on an instance, by name ("Label"). */
const textProp = (instance: InstanceNode, name: string): string | undefined => {
  const props = instance.componentProperties;
  const key = Object.keys(props).find((k) => k.split("#")[0] === name);
  return key === undefined ? undefined : String(props[key].value);
};

/** Whether a glyph frame (in a main) draws `glyph`: the path it was drawn from, kept in its plugin data. */
const drawsGlyph = (frame: SceneNode | null, glyph: keyof typeof GLYPHS) =>
  !!frame && frame.type === "FRAME" && frame.getPluginData("svg").indexOf(GLYPHS[glyph]) >= 0;

/** A glyph frame's shape's color variable. */
const glyphInk = (frame: SceneNode | null): string | undefined => {
  const shape = frame && "findChild" in frame ? (frame as FrameNode).findChild((n) => n.name === "Glyph") : null;
  return shape ? paintVar((shape as VectorNode).fills) : undefined;
};

/** A frame's focus ring: Foundry's "Focus ring" layer, a direct child. */
const hasRing = (node: SceneNode | null) => !!node && "findChild" in node && !!(node as FrameNode).findChild((n) => n.name === "Focus ring");

/** Badge's tones and icons (written here, not read from the spec). */
const BADGE_LOOK: Record<string, { fill: string; ink: string }> = {
  warning: { fill: "status/warning-solid", ink: "text/on-warning" },
  neutral: { fill: "status/neutral-solid", ink: "text/on-solid" },
  info: { fill: "status/info-solid", ink: "text/on-solid" },
  success: { fill: "status/success-solid", ink: "text/on-solid" },
};
const BADGE_GLYPH: Record<string, keyof typeof GLYPHS> = { warning: "warning", clock: "clock", info: "info", check: "check" };

/** Row 17, in the set: every variant's icon is its Icon's glyph (the glyph's path is kept in its main's frame). */
function badgeGlyphProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const glyph = BADGE_GLYPH[p.Icon];
    if (!glyph || !BADGE_LOOK[p.Tone]) problems.push(`${set.name} / ${variant.name}: no look for Tone ${p.Tone} and Icon ${p.Icon}`);
    else if (!drawsGlyph(variant.findChild((n) => n.name === "Icon"), glyph)) problems.push(`${set.name} / ${variant.name}: its icon isn't the ${glyph} glyph`);
  }
  return problems;
}

/** Row 17, in instances: every Badge instance on any page (nested ones included) draws its tone's fill, ink and icon. */
function badgeProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const tones = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Badge"]) {
    const at = `Data/Badge: ${where}`;
    const look = BADGE_LOOK[props.Tone];
    if (!look) {
      problems.push(`${at}: no look for Tone ${props.Tone}`);
      continue;
    }
    tones.add(props.Tone);
    if (paintVar(instance.fills) !== color(k, look.fill).id) problems.push(`${at}: its fill isn't ${look.fill}`);
    const label = instance.findChild((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
    if (!label || paintVar(label.fills) !== color(k, look.ink).id) problems.push(`${at}: its label isn't ${look.ink}`);
    const icon = instance.findChild((n) => n.type === "FRAME" && n.name === "Icon") as FrameNode | null;
    if (!icon || glyphInk(icon) !== color(k, look.ink).id) problems.push(`${at}: its icon isn't ${look.ink}`);
    else if (icon.visible !== (boolProp(instance, "Show icon") !== false)) problems.push(`${at}: its icon doesn't follow Show icon`);
  }
  for (const tone of Object.keys(BADGE_LOOK)) if (!tones.has(tone)) problems.push(`Data/Badge: no ${tone} instance on any page to read`);
  return problems;
}

/**
 * Row 18, in the set: md's and lg's icons are the automated and the manual glyphs, sm has none; lg's two segments share its
 * width; the border counts in the layout (an instance takes it from its main, and a check of what instances draw can't
 * read it).
 */
function segmentedGlyphProblems(set: ComponentNode | ComponentSetNode): string[] {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const sm = propsOf(variant).Size === "sm";
    if (propsOf(variant).Size === "lg") {
      const widths = [1, 2].map((n) => layerAt(variant, [`Segment ${n}`]) as FrameNode | null);
      if (widths.some((w) => w?.layoutSizingHorizontal !== "FILL")) problems.push(`${set.name} / ${variant.name}: its segments don't share its width`);
    }
    if (!variant.strokesIncludedInLayout) problems.push(`${set.name} / ${variant.name}: its border doesn't count in the layout (the padding would sit under it)`);
    for (const [i, glyph] of (["automated", "manual"] as const).entries()) {
      const icon = layerAt(variant, [`Segment ${i + 1}`, "Icon"]);
      if (!sm && !drawsGlyph(icon, glyph)) problems.push(`${set.name} / ${variant.name}: Segment ${i + 1}'s icon isn't the ${glyph} glyph`);
      if (sm && icon) problems.push(`${set.name} / ${variant.name}: Segment ${i + 1} has an icon; sm has none`);
    }
  }
  return problems;
}

/** Row 18, in instances: every Segmented control instance draws its border, its selected segment and its states. */
function segmentedProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Controls/Segmented control"]) {
    const at = `Controls/Segmented control: ${where}`;
    const sm = props.Size === "sm";
    const tall = sm ? "size/28" : props.Size === "lg" ? "size/48" : "size/32";
    seen.add(`${props.Size} ${props.Selected}`);
    const border = size(k, sm ? "stroke/1" : "stroke/control");
    if (paintVar(instance.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    if (paintVar(instance.strokes) !== color(k, "border/strong").id || STROKE_WIDTHS.some((f) => boundId(instance, f) !== border.id)) {
      problems.push(`${at}: its border isn't ${sm ? "stroke/1" : "stroke/control"} border/strong on every side`);
    }
    if (RADII.some((f) => boundId(instance, f) !== space(k, "radius/pill").id)) problems.push(`${at}: it isn't radius/pill`);
    if (hasRing(instance) !== (props.State === "focus")) problems.push(`${at}: its focus ring doesn't follow its State`);
    for (const i of [0, 1]) {
      const segment = instance.findChild((n) => n.type === "FRAME" && n.name === `Segment ${i + 1}`) as FrameNode | null;
      if (!segment) {
        problems.push(`${at}: no Segment ${i + 1}`);
        continue;
      }
      const selected = (props.Selected === "first") === (i === 0);
      const fill = selected ? "accent/default" : props.State === "hover" ? "surface/hover" : undefined;
      const ink = selected ? "text/on-solid" : "text/primary";
      const drawn = Array.isArray(segment.fills) && segment.fills.some((f: Paint) => f.visible !== false);
      if (fill ? paintVar(segment.fills) !== color(k, fill).id : drawn) problems.push(`${at}: Segment ${i + 1} ${fill ? `isn't ${fill}` : "has a fill"}`);
      if (boundId(segment, "height") !== size(k, tall).id) problems.push(`${at}: Segment ${i + 1} isn't ${tall} tall`);
      const label = segment.findChild((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
      if (!label || !label.characters || paintVar(label.fills) !== color(k, ink).id) problems.push(`${at}: Segment ${i + 1}'s label isn't ${ink}`);
      const icon = segment.findChild((n) => n.type === "FRAME" && n.name === "Icon") as FrameNode | null;
      if (!sm && (!icon || glyphInk(icon) !== color(k, ink).id)) problems.push(`${at}: Segment ${i + 1}'s icon isn't ${ink}`);
      if (!sm && icon && icon.visible !== (boolProp(instance, "Show icons") !== false)) problems.push(`${at}: Segment ${i + 1}'s icon doesn't follow Show icons`);
      if (sm && icon) problems.push(`${at}: Segment ${i + 1} has an icon; sm has none`);
    }
  }
  for (const want of ["md first", "md second", "sm first", "sm second", "lg first", "lg second"]) if (!seen.has(want)) problems.push(`Controls/Segmented control: no ${want} instance on any page to read`);
  return problems;
}

/** The menu's place: its right edge on the 24px button's, space/8 below it (written here, not read from the spec). */
const MENU_AT = { x: 24 - 160, y: 24 + 8 };

/** Row 19, in the set: the button's icon is the kebab glyph. */
function kebabGlyphProblems(set: ComponentNode | ComponentSetNode): string[] {
  return variantsOf(set)
    .filter((v) => !drawsGlyph(layerAt(v, ["Button", "Icon"]), "kebab"))
    .map((v) => `${set.name} / ${v.name}: its icon isn't the kebab glyph`);
}

/** Row 19, in instances: every Kebab menu instance draws its button, and its menu exactly when expanded. */
async function kebabProblems(): Promise<string[]> {
  const k = theKit();
  const styles = k.styles;
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Controls/Kebab menu"]) {
    const at = `Controls/Kebab menu: ${where}`;
    const expanded = props.Expanded === "true";
    seen.add(props.Expanded);
    if (expanded) seen.add(`open ${props.State}`);
    const button = instance.findChild((n) => n.type === "FRAME" && n.name === "Button") as FrameNode | null;
    if (!button) {
      problems.push(`${at}: no button to read`);
      continue;
    }
    if (boundId(button, "width") !== size(k, "size/24").id || boundId(button, "height") !== size(k, "size/24").id) problems.push(`${at}: its button isn't size/24`);
    if (glyphInk(button.findChild((n) => n.name === "Icon")) !== color(k, "text/primary").id) problems.push(`${at}: its icon isn't text/primary`);
    const tinted = props.State === "hover" || expanded;
    const filled = Array.isArray(button.fills) && button.fills.some((f: Paint) => f.visible !== false);
    if (tinted ? paintVar(button.fills) !== color(k, "surface/hover").id : filled) problems.push(`${at}: its button ${tinted ? "isn't surface/hover" : "has a fill at rest"}`);
    if (hasRing(button) !== (props.State === "focus" && !expanded)) problems.push(`${at}: its button's focus ring doesn't follow its State`);
    const menu = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Menu") as InstanceNode | null;
    if (!expanded) {
      if (menu) problems.push(`${at}: closed, but it has a menu`);
      continue;
    }
    if (!menu || !menu.visible) {
      problems.push(`${at}: expanded, but it shows no menu`);
      continue;
    }
    const main = await mainOf(menu);
    if (typeof main === "string") problems.push(`${at}: its menu: ${main}`);
    else if (!main || main.name !== "Overlay/Popover" || main.parent?.type === "COMPONENT_SET") problems.push(`${at}: its menu isn't a Popover instance`);
    if (boundId(menu, "width") !== size(k, "size/160").id || Math.abs(menu.width - 160) > 0.05) problems.push(`${at}: its menu isn't 160 wide, bound to size/160`);
    if (menu.layoutPositioning !== "ABSOLUTE" || menu.x !== MENU_AT.x || menu.y !== MENU_AT.y) {
      problems.push(`${at}: its menu isn't placed below the button, right edges aligned (absolute at ${MENU_AT.x}, ${MENU_AT.y})`);
    }
    if (boolProp(menu, "Show accent") === true) problems.push(`${at}: its menu shows the accent`);
    const items = layerAt(menu, ["Content", "Items"]) as FrameNode | null;
    const rows = (items?.children ?? []).filter((n) => n.type === "FRAME") as FrameNode[];
    if (rows.map((n) => n.name).join(",") !== "Item 1,Item 2") {
      problems.push(`${at}: its menu doesn't hold Item 1 and Item 2`);
      continue;
    }
    for (const [i, item] of rows.entries()) {
      if (boundId(item, "height") !== size(k, "size/32").id) problems.push(`${at}: ${item.name} isn't size/32 tall`);
      const label = item.findChild((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
      if (!label || !label.characters || label.textStyleId !== styles.get("Body")?.id || paintVar(label.fills) !== color(k, "text/primary").id) {
        problems.push(`${at}: ${item.name}'s words aren't Body text/primary`);
      }
      const hovered = props.State === "hover" && i === 1;
      const filled = Array.isArray(item.fills) && item.fills.some((f: Paint) => f.visible !== false);
      if (hovered ? paintVar(item.fills) !== color(k, "surface/hover").id : filled) problems.push(`${at}: ${item.name} ${hovered ? "isn't surface/hover" : "has a fill"}`);
      if (hasRing(item) !== (props.State === "focus" && i === 0)) problems.push(`${at}: ${item.name}'s focus ring doesn't follow its State`);
    }
  }
  if (!seen.has("true") || !seen.has("false")) problems.push("Controls/Kebab menu: no open and closed instances on any page to read");
  // The items' hover and focus show only in an open menu: one open instance in each State, so the row reads them.
  for (const state of ["default", "hover", "focus"]) if (!seen.has(`open ${state}`)) problems.push(`Controls/Kebab menu: no open ${state} instance on any page to read`);
  return problems;
}

/** The trigger's ink by State, and the panel's place below its 16 line (written here, not read from the spec). */
const DETAIL_INK: Record<string, string> = { default: "text/muted-on-tint", hover: "text/primary", focus: "text/muted-on-tint" };
const PANEL_AT = { x: 0, y: 16 + 8 };

/** Row 20, in the set: the trigger's glyph is the chevron. */
function detailGlyphProblems(set: ComponentNode | ComponentSetNode): string[] {
  return variantsOf(set)
    .filter((v) => !drawsGlyph(v.findChild((n) => n.name === "Chevron"), "chevron"))
    .map((v) => `${set.name} / ${v.name}: its chevron isn't the chevron glyph`);
}

/** Row 20, in instances: every Expandable detail instance (the banner's included) draws its trigger, and its panel exactly when expanded. */
async function detailProblems(): Promise<string[]> {
  const k = theKit();
  const styles = k.styles;
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Expandable detail"]) {
    const at = `Data/Expandable detail: ${where}`;
    const expanded = props.Expanded === "true";
    const ink = DETAIL_INK[props.State];
    seen.add(props.Expanded);
    if (boundId(instance, "height") !== size(k, "size/16").id) problems.push(`${at}: its line isn't size/16`);
    const label = instance.findChild((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
    if (!label || !label.characters || paintVar(label.fills) !== color(k, ink).id) problems.push(`${at}: its label isn't ${ink}`);
    const chevron = instance.findChild((n) => n.type === "FRAME" && n.name === "Chevron") as FrameNode | null;
    if (!chevron || glyphInk(chevron) !== color(k, ink).id) problems.push(`${at}: its chevron isn't ${ink}`);
    else if (Math.abs(Math.abs(chevron.rotation) - (expanded ? 180 : 0)) > 0.5) problems.push(`${at}: its chevron ${expanded ? "isn't turned over" : "is turned"}`);
    if (hasRing(instance) !== (props.State === "focus")) problems.push(`${at}: its focus ring doesn't follow its State`);
    const panel = instance.findChild((n) => n.type === "INSTANCE" && n.name === "Panel") as InstanceNode | null;
    if (!expanded) {
      if (panel) problems.push(`${at}: closed, but it has a panel`);
      continue;
    }
    if (!panel || !panel.visible) {
      problems.push(`${at}: expanded, but it shows no panel`);
      continue;
    }
    const main = await mainOf(panel);
    if (typeof main === "string") problems.push(`${at}: its panel: ${main}`);
    else if (!main || main.name !== "Overlay/Popover" || main.parent?.type === "COMPONENT_SET") problems.push(`${at}: its panel isn't a Popover instance`);
    if (panel.layoutPositioning !== "ABSOLUTE" || panel.x !== PANEL_AT.x || panel.y !== PANEL_AT.y) {
      problems.push(`${at}: its panel isn't placed below the line, left edges aligned (absolute at ${PANEL_AT.x}, ${PANEL_AT.y})`);
    }
    if (boolProp(panel, "Show accent") === true) problems.push(`${at}: its panel shows the accent`);
    const words = layerAt(panel, ["Content", "Detail text"]) as TextNode | null;
    if (!words || words.type !== "TEXT" || !words.characters) problems.push(`${at}: its panel has no words ("Detail text" in its slot)`);
    else if (words.textStyleId !== styles.get("Body")?.id || paintVar(words.fills) !== color(k, "text/primary").id) problems.push(`${at}: its panel's words aren't Body text/primary`);
  }
  if (!seen.has("true") || !seen.has("false")) problems.push("Data/Expandable detail: no open and closed instances on any page to read");
  return problems;
}

/** Row 21, in instances: every Notice instance on any page draws its tone's surface, edge and icon color. */
function noticeInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const tones = new Set<string>();
  for (const { where, instance, props } of PLACED["Feedback/Notice"]) {
    const at = `Feedback/Notice: ${where}`;
    const look = NOTICE_LOOK[props.Tone];
    if (!look) {
      problems.push(`${at}: no look for Tone ${props.Tone}`);
      continue;
    }
    tones.add(props.Tone);
    if (paintVar(instance.fills) !== color(k, look.fill).id) problems.push(`${at}: its fill isn't ${look.fill}`);
    if (glyphInk(layerAt(instance, ["Icon", "Glyph"])) !== color(k, look.ink).id) problems.push(`${at}: its icon isn't ${look.ink}`);
    if (look.border) {
      const oneEach = STROKE_WIDTHS.every((f) => boundId(instance, f) === size(k, "stroke/1").id);
      if (paintVar(instance.strokes) !== color(k, look.border).id || !oneEach) problems.push(`${at}: its edge isn't a 1px (stroke/1) ${look.border} stroke on every side`);
    } else if (instance.strokes.some((paint) => paint.visible !== false) && weighted(instance)) problems.push(`${at}: it draws an edge; the warning tone has its bar`);
  }
  for (const tone of Object.keys(NOTICE_LOOK)) if (!tones.has(tone)) problems.push(`Feedback/Notice: no ${tone} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 22. Scenario card

/** The card's fund columns, left to right, with their widths (none: the fund column fills the rest). Written here. */
const CARD_FUND_CELLS = ["Fund", "Amount", "Basis", "Short term", "Long term", "Est tax"];
const CARD_FUND_WIDTHS: Record<string, number> = { Amount: 72, Basis: 48, "Short term": 56, "Long term": 56, "Est tax": 48 }; // Basis is headed Method: 48
/** The tax summary's lines: label, strong, muted, signed (colored by sign), a rule above. Written here. */
const CARD_SUMMARY_LINES: [string, boolean, boolean, boolean, boolean][] = [
  ["ST capital gains", false, false, true, false],
  ["LT capital gains", false, false, true, false],
  ["Losses harvested", false, false, true, false],
  ["Net taxable gain", true, false, false, true],
  ["Federal tax", false, false, false, false],
  ["State tax", false, true, false, false],
  ["Est. total tax", true, false, false, true],
];
const CARD_MIX_COLUMNS = ["Stocks", "Bonds", "Reserves"];
/** Each mix column's width and its heading's legend dot color. Written here. */
const CARD_MIX_WIDTHS: Record<string, number> = { Stocks: 64, Bonds: 64, Reserves: 68 };
const CARD_MIX_DOTS: Record<string, string> = { Stocks: "chart/equity", Bonds: "chart/bonds", Reserves: "chart/reserves" };
const CARD_MIX_ROWS = ["Current", "Target", "After sale", "Gap to target"];
/** The tax summary's children after its title: its lines, and last Breakdown, right after the total. Written here. */
const CARD_SUMMARY_CHILDREN = ["ST capital gains", "LT capital gains", "Losses harvested", "Net taxable gain", "Federal tax", "State tax", "Est. total tax", "Breakdown"];
/** The heading's items, left to right. Written here. */
const CARD_HEADER = ["Name and account", "Badge", "Kebab menu"];
/** The account every variant shows under the name, its name and its masked number: the system recommendation's, from definitions/sample.ts. */
const CARD_ACCOUNT_NAME = scenarioCard("recommended").accountName;
const CARD_ACCOUNT_NUMBER = scenarioCard("recommended").accountNumber;
/** The card's parts, in order. */
const CARD_PARTS =["Header", "Fund columns", "Funds", "Tax summary", "Asset mix", "Narrative", "Actions"];
/** A signed figure's color: "+" finance/gain, "−" finance/loss, else text/primary. */
const signInk = (text: string) => (text.startsWith("+") ? "finance/gain" : text.startsWith("−") ? "finance/loss" : "text/primary");

/** An instance at `path` in `variant`: its main's set and variant properties, or a problem. */
async function nestedAt(variant: ComponentNode, path: string[], setName: string, at: string, problems: string[]): Promise<{ instance: InstanceNode; props: Record<string, string> } | null> {
  const node = layerAt(variant, path);
  if (!node || node.type !== "INSTANCE") {
    problems.push(`${at}: no ${setName} instance "${path.join(" › ")}"`);
    return null;
  }
  const main = await mainOf(node);
  if (typeof main === "string") {
    problems.push(`${at}: "${path.join(" › ")}": ${main}`);
    return null;
  }
  const actual = main.parent?.type === "COMPONENT_SET" ? main.parent.name : main.name;
  if (actual !== setName) {
    problems.push(`${at}: "${path.join(" › ")}" is a ${actual}, not a ${setName}`);
    return null;
  }
  return { instance: node, props: propsOf(main) };
}

/**
 * Row 22, in the set: the card's parts in order; size/448 wide, surface/raised, a 1px border/default edge on every side
 * not counted in the layout, radius/md, clipping; the heading on surface/subtle with a border/subtle rule below, its Name
 * referenced by Name, its account a row of its name (Account name, filling, truncating) and its masked number (Account
 * number, hugging, whole), its Badge exposed (automated info "System recommendation · Tax-first", manual neutral "Custom",
 * Show icon off) and its Kebab menu exposed and closed; the Funds slot (a SLOT with the set's Funds property), each of its
 * rows' cells as wide as the column headings'; the tax summary's lines in order, the signed figures colored by their
 * sign, the muted lines text/muted, the rule lines with a border/subtle rule; three md Allocation stacked bars, current
 * (with its legend), target and after, the others without; the mix table's gap row on surface/muted, each gap finance/away
 * unless it is 0.0%; the narrative an exposed neutral Notice without title or action, filling the width; Edit scenario
 * (secondary md) and Review order (primary md).
 */
async function scenarioCardProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const slotProps = set.type === "COMPONENT_SET" ? Object.entries(set.componentPropertyDefinitions).filter(([key, d]) => d.type === "SLOT" && key.split("#")[0] === "Funds") : [];
  if (slotProps.length !== 1) problems.push(`${set.name}: ${slotProps.length} Funds slot properties, not 1`);
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const names = variant.children.map((n) => n.name);
    if (names.join("|") !== CARD_PARTS.join("|")) problems.push(`${at}: its parts are ${names.join(", ")}, not ${CARD_PARTS.join(", ")}`);
    if (boundId(variant, "width") !== size(k, "size/448").id || Math.abs(variant.width - 448) > 0.05) problems.push(`${at}: isn't 448 wide, bound to size/448`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    const edge = [variant.strokeTopWeight, variant.strokeRightWeight, variant.strokeBottomWeight, variant.strokeLeftWeight].join(",");
    if (paintVar(variant.strokes) !== color(k, "border/default").id || edge !== "1,1,1,1" || variant.strokesIncludedInLayout) problems.push(`${at}: its edge isn't a 1px border/default stroke on every side, outside the layout`);
    if (boundId(variant, "topLeftRadius") !== space(k, "radius/md").id || !variant.clipsContent) problems.push(`${at}: its corners aren't radius/md, clipping`);

    const header = layerAt(variant, ["Header"]) as FrameNode | null;
    if (!header || paintVar(header.fills) !== color(k, "surface/subtle").id || paintVar(header.strokes) !== color(k, "border/subtle").id || header.strokeBottomWeight !== 1 || header.strokeTopWeight !== 0) {
      problems.push(`${at}: the heading isn't on surface/subtle over a 1px border/subtle rule`);
    }
    const items = header && "children" in header ? header.children.map((n) => n.name) : [];
    if (items.join("|") !== CARD_HEADER.join("|")) problems.push(`${at}: the heading holds ${items.join(", ")}, not ${CARD_HEADER.join(", ")}`);
    if (!header || header.layoutMode !== "HORIZONTAL" || header.counterAxisAlignItems !== "CENTER") problems.push(`${at}: the heading doesn't center its items on its height, in a row`);
    const titles = layerAt(variant, ["Header", "Name and account"]) as FrameNode | null;
    if (!titles || titles.layoutMode !== "VERTICAL" || titles.children.map((n) => n.name).join("|") !== "Name|Account" || titles.layoutSizingHorizontal !== "FILL") {
      problems.push(`${at}: "Name and account" isn't the Name over the Account, filling the room the badge and the menu leave`);
    }
    if (layerAt(variant, ["Header", "Name and account", "Name"])?.componentPropertyReferences?.characters?.split("#")[0] !== "Name") problems.push(`${at}: the heading's Name isn't referenced by Name`);
    // The account: a row of its name (filling, truncating) then its masked number (hugging, never truncating), so with
    // too little room only the name shortens.
    const account = layerAt(variant, ["Header", "Name and account", "Account"]) as FrameNode | null;
    if (
      !account || account.type !== "FRAME" || account.layoutMode !== "HORIZONTAL" || account.layoutSizingHorizontal !== "FILL" ||
      boundId(account, "itemSpacing") !== space(k, "space/4").id || account.children.map((n) => n.name).join("|") !== "Account name|Account number"
    ) {
      problems.push(`${at}: the account isn't a row, filling, space/4 apart, of its Account name then its Account number`);
    }
    for (const [layer, prop, want, fills] of [["Account name", "Account name", CARD_ACCOUNT_NAME, true], ["Account number", "Account number", CARD_ACCOUNT_NUMBER, false]] as const) {
      const t = layerAt(variant, ["Header", "Name and account", "Account", layer]) as TextNode | null;
      if (!t || t.type !== "TEXT" || t.componentPropertyReferences?.characters?.split("#")[0] !== prop) {
        problems.push(`${at}: the account's ${layer} isn't a text layer referenced by ${prop}`);
        continue;
      }
      if (t.characters !== want) problems.push(`${at}: the account's ${layer} says "${t.characters}", not the system recommendation's "${want}"`);
      if (paintVar(t.fills) !== color(k, "text/muted-on-tint").id) problems.push(`${at}: the account's ${layer} isn't text/muted-on-tint`);
      if (fills && (t.layoutSizingHorizontal !== "FILL" || t.textTruncation !== "ENDING")) problems.push(`${at}: the account's name doesn't fill the room and truncate`);
      if (!fills && (t.layoutSizingHorizontal !== "HUG" || t.textTruncation !== "DISABLED")) problems.push(`${at}: the account's number doesn't hug its words, whole`);
    }
    const badge = await nestedAt(variant, ["Header", "Badge"], "Data/Badge", at, problems);
    if (badge) {
      const want = p.Mode === "automated" ? { tone: "info", label: "System recommendation · Tax-first" } : { tone: "neutral", label: "Custom" };
      if (!badge.instance.isExposedInstance) problems.push(`${at}: the Badge isn't exposed`);
      if (badge.props.Tone !== want.tone) problems.push(`${at}: the Badge is ${badge.props.Tone}, not ${want.tone}`);
      if (textProp(badge.instance, "Label") !== want.label) problems.push(`${at}: the Badge says "${textProp(badge.instance, "Label")}", not "${want.label}"`);
      if (boolProp(badge.instance, "Show icon") !== false) problems.push(`${at}: the Badge shows its icon`);
    }
    const kebab = await nestedAt(variant, ["Header", "Kebab menu"], "Controls/Kebab menu", at, problems);
    if (kebab && (!kebab.instance.isExposedInstance || kebab.props.Expanded !== "false")) problems.push(`${at}: the Kebab menu isn't exposed and closed`);

    const heads = layerAt(variant, ["Fund columns"]) as FrameNode | null;
    const headWidths = CARD_FUND_CELLS.map((c) => (heads?.findChild((n) => n.name === c) as FrameNode | null)?.width);
    for (const [i, c] of CARD_FUND_CELLS.entries()) {
      if (headWidths[i] === undefined) problems.push(`${at}: no "${c}" column heading`);
      else if (CARD_FUND_WIDTHS[c] !== undefined && Math.abs((headWidths[i] as number) - CARD_FUND_WIDTHS[c]) > 0.05) problems.push(`${at}: the "${c}" column is ${headWidths[i]} wide, not ${CARD_FUND_WIDTHS[c]}`);
    }
    const slot = variant.findChild((n) => n.name === "Funds");
    if (!slot || slot.type !== "SLOT") problems.push(`${at}: "Funds" isn't a slot`);
    else {
      if (!slot.children.length) problems.push(`${at}: the Funds slot has no rows`);
      for (const row of slot.children as FrameNode[]) {
        for (const [i, c] of CARD_FUND_CELLS.entries()) {
          const cell = "findChild" in row ? (row.findChild((n) => n.name === c) as FrameNode | null) : null;
          if (!cell) problems.push(`${at}: Funds › ${row.name} has no "${c}" cell`);
          else if (headWidths[i] !== undefined && Math.abs(cell.width - (headWidths[i] as number)) > 0.05) problems.push(`${at}: Funds › ${row.name} › ${c} is ${cell.width} wide, its heading ${headWidths[i]}`);
        }
        for (const c of ["Short term", "Long term"]) {
          const value = layerAt(row, [c, "Value"]) as TextNode | null;
          if (!value || paintVar(value.fills) !== color(k, signInk(value.characters)).id) problems.push(`${at}: Funds › ${row.name} › ${c} isn't colored by its sign`);
        }
        const symbol = layerAt(row, ["Fund", "Symbol"]) as TextNode | null;
        if (!symbol || symbol.type !== "TEXT" || symbol.textStyleId !== k.styles.get("Body-link")?.id || paintVar(symbol.fills) !== color(k, "text/link").id) {
          problems.push(`${at}: Funds › ${row.name}'s symbol isn't drawn as Link md (Body-link, text/link)`);
        }
      }
    }

    const summary = layerAt(variant, ["Tax summary"]) as FrameNode | null;
    const lineNames = summary ? summary.children.slice(1).map((n) => n.name) : [];
    if (lineNames.join("|") !== CARD_SUMMARY_CHILDREN.join("|")) problems.push(`${at}: the tax summary's lines are ${lineNames.join(", ")}`);
    const breakdownLine = layerAt(variant, ["Tax summary", "Breakdown"]) as FrameNode | null;
    if (!breakdownLine || breakdownLine.layoutMode !== "HORIZONTAL" || breakdownLine.primaryAxisAlignItems !== "MAX") problems.push(`${at}: Breakdown's line doesn't hold its content at the right`);
    const breakdown = await nestedAt(variant, ["Tax summary", "Breakdown", "Trigger"], "Data/Expandable detail", at, problems);
    if (breakdown && (!breakdown.instance.isExposedInstance || breakdown.props.Expanded !== "false" || textProp(breakdown.instance, "Label") !== "Breakdown")) {
      problems.push(`${at}: Breakdown isn't an exposed, closed Expandable detail labeled Breakdown`);
    }
    for (const [label, , muted, signed, rule] of CARD_SUMMARY_LINES) {
      const line = layerAt(variant, ["Tax summary", label]) as FrameNode | null;
      const value = layerAt(variant, ["Tax summary", label, "Value"]) as TextNode | null;
      if (!line || !value) continue;
      const ink = muted ? "text/muted" : signed ? signInk(value.characters) : "text/primary";
      if (paintVar(value.fills) !== color(k, ink).id) problems.push(`${at}: Tax summary › ${label} isn't ${ink}`);
      const ruled = paintVar(line.strokes) === color(k, "border/subtle").id && line.strokeTopWeight === 1;
      if (ruled !== rule) problems.push(`${at}: Tax summary › ${label} ${rule ? "has no" : "has a"} rule above it`);
    }

    for (const [i, [name, kind]] of [["Current", "current"], ["Target", "target"], ["After sale", "after"]].entries()) {
      const bar = await nestedAt(variant, ["Asset mix", "Bars", name], "Data/Allocation stacked bar", at, problems);
      if (!bar) continue;
      if (bar.props.Kind !== kind || bar.props.Size !== "md") problems.push(`${at}: the "${name}" bar is ${bar.props.Kind} ${bar.props.Size}, not ${kind} md`);
      if (boolProp(bar.instance, "Show legend") !== (i === 0)) problems.push(`${at}: the "${name}" bar ${i === 0 ? "has no" : "has a"} legend`);
    }
    for (const c of CARD_MIX_COLUMNS) {
      const cell = layerAt(variant, ["Asset mix", "Table", "Columns", c]) as FrameNode | null;
      const names = cell && "children" in cell ? cell.children.map((n) => n.name).join("|") : "";
      const dot = layerAt(variant, ["Asset mix", "Table", "Columns", c, "Dot"]) as FrameNode | null;
      const words = layerAt(variant, ["Asset mix", "Table", "Columns", c, "Label"]) as TextNode | null;
      if (!cell || names !== "Dot|Label" || cell.primaryAxisAlignItems !== "MAX") problems.push(`${at}: the ${c} heading isn't its dot then its words, at the right`);
      else if (Math.abs(cell.width - CARD_MIX_WIDTHS[c]) > 0.05) problems.push(`${at}: the ${c} column is ${cell.width} wide, not ${CARD_MIX_WIDTHS[c]}`);
      if (!dot || paintVar(dot.fills) !== color(k, CARD_MIX_DOTS[c]).id || boundId(dot, "topLeftRadius") !== space(k, "radius/pill").id) problems.push(`${at}: the ${c} heading's dot isn't a ${CARD_MIX_DOTS[c]} pill`);
      if (!words || paintVar(words.fills) !== color(k, "text/primary").id) problems.push(`${at}: the ${c} heading's words aren't text/primary`);
    }
    const gapRow = layerAt(variant, ["Asset mix", "Table", "Gap to target"]) as FrameNode | null;
    if (!gapRow || paintVar(gapRow.fills) !== color(k, "surface/muted").id) problems.push(`${at}: the gap row isn't on surface/muted`);
    for (const c of CARD_MIX_COLUMNS) {
      const value = layerAt(variant, ["Asset mix", "Table", "Gap to target", c, "Value"]) as TextNode | null;
      const ink = value && value.characters === "0.0%" ? "text/primary" : "finance/away";
      if (!value || paintVar(value.fills) !== color(k, ink).id) problems.push(`${at}: the ${c} gap isn't ${ink}`);
    }

    const notice = await nestedAt(variant, ["Narrative", "Notice"], "Feedback/Notice", at, problems);
    if (notice) {
      if (!notice.instance.isExposedInstance || notice.props.Tone !== "neutral") problems.push(`${at}: the narrative isn't an exposed neutral Notice`);
      if (boolProp(notice.instance, "Show title") !== false || boolProp(notice.instance, "Show action") !== false) problems.push(`${at}: the narrative's Notice shows its title or its action`);
      if (notice.instance.layoutSizingHorizontal !== "FILL") problems.push(`${at}: the narrative's Notice doesn't fill the width`);
    }
    for (const [name, kind] of [["Edit scenario", "secondary"], ["Review order", "primary"]]) {
      const button = await nestedAt(variant, ["Actions", name], "Controls/Button", at, problems);
      if (button && (button.props.Kind !== kind || button.props.Size !== "md" || textProp(button.instance, "Label") !== name)) problems.push(`${at}: "${name}" isn't a ${kind} md Button labeled ${name}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 23. Dialog

/** Each Size's width token and value, centered; at the bottom every Size's are size/320. Written here. */
const DIALOG_WIDTH: Record<string, string> = { sm: "size/520", md: "size/560", lg: "size/800" };
const DIALOG_PX: Record<string, number> = { sm: 520, md: 560, lg: 800 };
/** A dialog's width token and value, or nothing for a Placement or a Size there is no rule for. */
const dialogWidth = (p: Record<string, string>): [string, number] | undefined =>
  !DIALOG_WIDTH[p.Size] ? undefined : p.Placement === "bottom" ? ["size/320", 320] : p.Placement === "center" ? [DIALOG_WIDTH[p.Size], DIALOG_PX[p.Size]] : undefined;
/** The Buttons' words, kinds, booleans and whether each shows in the main (its boolean's default). Written here. */
const DIALOG_BUTTONS: [string, string, string, string | null, boolean][] = [
  ["Primary", "primary", "Apply", null, true],
  ["Third", "secondary", "Discard", "Show third button", false],
  ["Secondary", "secondary", "Cancel", "Show secondary button", true],
];

/** Whether a node draws a stroke: a visible paint on a side with a width. */
const drawsStroke = (node: SceneNode) =>
  "strokes" in node && (node as GeometryMixin).strokes.some((paint) => paint.visible !== false) && weighted(node as unknown as IndividualStrokesMixin);
/** Whether a node draws an effect (a shadow or a blur). */
const drawsEffect = (node: SceneNode) => "effects" in node && (node as BlendMixin).effects.some((e) => e.visible !== false);

/** Row 23, in the set: see the header. */
async function dialogProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const slotProps = set.type === "COMPONENT_SET" ? Object.entries(set.componentPropertyDefinitions).filter(([key, d]) => d.type === "SLOT" && key.split("#")[0] === "Content") : [];
  if (slotProps.length !== 1) problems.push(`${set.name}: ${slotProps.length} Content slot properties, not 1`);
  const slotKey = slotProps[0]?.[0];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const warning = p.Tone === "warning";
    const bottom = p.Placement === "bottom";
    const width = dialogWidth(p);
    if (!width || (p.Tone !== "default" && !warning)) {
      problems.push(`${at}: no rule for Placement ${p.Placement}, Size ${p.Size} and Tone ${p.Tone}`);
      continue;
    }
    const parts = variant.children.map((n) => n.name).join(",");
    const want = warning ? "Header,Content,Footer,Accent" : "Header,Content,Footer";
    if (parts !== want) problems.push(`${at}: its parts are ${parts || "none"}, not ${want}`);
    if (boundId(variant, "width") !== size(k, width[0]).id || Math.abs(variant.width - width[1]) > 0.05) {
      problems.push(`${at}: it isn't ${width[1]} wide, bound to ${width[0]}`);
    }
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    if (RADII.some((f) => boundId(variant, f) !== space(k, bottom && f.startsWith("bottom") ? "radius/none" : "radius/md").id)) {
      problems.push(`${at}: its ${bottom ? "top corners aren't radius/md, or its bottom ones radius/none" : "corners aren't radius/md"}`);
    }
    if (!variant.clipsContent) problems.push(`${at}: it doesn't clip its content (the warning bar would pass its corners)`);
    if (variant.strokes.length) problems.push(`${at}: it has a stroke; a dialog has no edge`);
    if (variant.effects.length) problems.push(`${at}: it has an effect; a dialog has no shadow`);

    const header = layerAt(variant, ["Header"]) as FrameNode | null;
    const items = header?.children.map((n) => n.name).join(",") ?? "";
    const wantItems = `${warning ? "Icon," : ""}${bottom ? "Words" : "Title"},Close`;
    if (!header || header.layoutMode !== "HORIZONTAL" || header.counterAxisAlignItems !== "MIN") problems.push(`${at}: the header isn't a horizontal frame aligned to the top`);
    if (items !== wantItems) problems.push(`${at}: the header holds ${items || "nothing"}, not ${wantItems}`);
    if (warning) {
      const glyph = layerAt(variant, ["Header", "Icon", "Glyph"]);
      if (!drawsGlyph(glyph, "warning")) problems.push(`${at}: the header's sign isn't the warning glyph`);
      if (glyphInk(glyph) !== color(k, "status/warning-icon").id) problems.push(`${at}: the warning sign isn't status/warning-icon`);
    }
    const title = layerAt(variant, bottom ? ["Header", "Words", "Title"] : ["Header", "Title"]);
    const titleWords = bottom ? (layerAt(variant, ["Header", "Words"]) as FrameNode | null) : null;
    if (bottom && (titleWords?.layoutSizingHorizontal !== "FILL" || titleWords.primaryAxisAlignItems !== "CENTER")) problems.push(`${at}: the title's frame doesn't fill the header and center it`);
    if (!title || title.type !== "TEXT") problems.push(`${at}: no Title text in the header`);
    else {
      if (title.componentPropertyReferences?.characters?.split("#")[0] !== "Title") problems.push(`${at}: the title isn't referenced by Title`);
      if (paintVar(title.fills) !== color(k, "text/primary").id) problems.push(`${at}: the title isn't text/primary`);
      if (title.layoutSizingHorizontal !== "FILL" || title.textAutoResize !== "HEIGHT" || title.textTruncation === "ENDING") {
        problems.push(`${at}: the title doesn't fill the header and wrap (a title is never shortened)`);
      }
    }
    const close = layerAt(variant, ["Header", "Close"]);
    if (close?.componentPropertyReferences?.visible?.split("#")[0] !== "Show close") problems.push(`${at}: the close button isn't shown by Show close`);
    const button = layerAt(variant, ["Header", "Close", "Button"]) as FrameNode | null;
    const filled = !!button && Array.isArray(button.fills) && button.fills.some((f: Paint) => f.visible !== false);
    if (!button || filled || RADII.some((f) => boundId(button, f) !== space(k, "radius/pill").id)) problems.push(`${at}: the close button isn't a round target with no fill`);
    const mark = layerAt(variant, ["Header", "Close", "Button", "Icon"]);
    if (!drawsGlyph(mark, "close") || glyphInk(mark) !== color(k, "text/primary").id) problems.push(`${at}: the close button's mark isn't the close glyph in text/primary`);

    const slot = layerAt(variant, ["Content"]);
    if (!slot || slot.type !== "SLOT") problems.push(`${at}: "Content" isn't a slot`);
    else if ((slot as unknown as { componentPropertyReferences: { slotContentId?: string } | null }).componentPropertyReferences?.slotContentId !== slotKey) {
      problems.push(`${at}: its slot doesn't reference the set's Content property`);
    }
    // The placeholder fills the slot's width and wraps, as the Title does, so it is never wider than the slot.
    const words = slot && "children" in slot ? ((slot as FrameNode).findChild((n) => n.type === "TEXT" && n.name === "Text") as TextNode | null) : null;
    if (slot && !words) problems.push(`${at}: its Content slot has no placeholder "Text"`);
    else if (slot && words && (words.layoutSizingHorizontal !== "FILL" || words.textAutoResize !== "HEIGHT" || words.width > slot.width + 0.05)) {
      problems.push(`${at}: its Content slot's "Text" doesn't fill the slot's width and wrap (${Math.round(words.width)} wide in a ${Math.round(slot.width)} slot)`);
    }

    const footer = layerAt(variant, ["Footer"]) as FrameNode | null;
    if (bottom) {
      if (!footer || footer.layoutMode !== "VERTICAL") problems.push(`${at}: the footer isn't a vertical frame, its buttons one above the other`);
      if (!footer || paintVar(footer.strokes) !== color(k, "border/default").id || !footer.strokesIncludedInLayout || footer.strokeLeftWeight + footer.strokeRightWeight + footer.strokeBottomWeight !== 0) {
        problems.push(`${at}: no border/default line on the top of the footer only, taking its width in the layout`);
      }
    } else if (!footer || footer.layoutMode !== "HORIZONTAL" || footer.primaryAxisAlignItems !== "MIN") problems.push(`${at}: the footer isn't a horizontal frame, its buttons on the left`);
    if ((footer?.children.map((n) => n.name).join(",") ?? "") !== "Primary,Third,Secondary") problems.push(`${at}: the footer doesn't hold Primary, Third, then Secondary (the main action first)`);
    const buttonSize = bottom ? "lg" : "sm";
    for (const [name, kind, label, property, inMain] of DIALOG_BUTTONS) {
      // At the bottom a warning always shows its secondary button: no property hides it.
      const shownBy = bottom && warning && name === "Secondary" ? null : property;
      const nested = await nestedAt(variant, ["Footer", name], "Controls/Button", at, problems);
      if (!nested) continue;
      if (!nested.instance.isExposedInstance) problems.push(`${at}: "${name}" isn't exposed (its words couldn't be set on the dialog)`);
      if (nested.props.Kind !== kind || nested.props.Size !== buttonSize || nested.props.State !== "default" || textProp(nested.instance, "Label") !== label) {
        problems.push(`${at}: "${name}" isn't a ${kind} ${buttonSize} Button labeled ${label}`);
      }
      if (bottom && nested.instance.layoutSizingHorizontal !== "FILL") problems.push(`${at}: "${name}" doesn't fill the footer`);
      const ref = nested.instance.componentPropertyReferences?.visible?.split("#")[0];
      if (shownBy ? ref !== shownBy : ref !== undefined) problems.push(`${at}: "${name}" ${shownBy ? `isn't shown by ${shownBy}` : "is hidden by a property; this button always shows"}`);
      if (nested.instance.visible !== inMain) problems.push(`${at}: "${name}" is ${nested.instance.visible ? "shown" : "hidden"} in the main, not ${inMain ? "shown" : "hidden"}${shownBy ? ` (${shownBy} is ${inMain ? "on" : "off"} by default)` : ""}`);
    }

    const bar = variant.findChild((n) => n.type === "FRAME" && n.name === "Accent") as FrameNode | null;
    if (warning) {
      if (!bar || paintVar(bar.strokes) !== color(k, "status/warning-accent").id || boundId(bar, "strokeLeftWeight") !== size(k, "stroke/accent").id || bar.strokeTopWeight + bar.strokeRightWeight + bar.strokeBottomWeight !== 0) {
        problems.push(`${at}: no status/warning-accent bar on its left edge only`);
      } else if (bar.layoutPositioning !== "ABSOLUTE" || bar.x !== 0 || bar.y !== 0 || Math.abs(bar.height - variant.height) > 0.05 || bar.constraints.vertical !== "STRETCH") {
        problems.push(`${at}: its warning bar isn't absolute on the left edge, as tall as the dialog and stretching with it`);
      }
    } else if (bar) problems.push(`${at}: has a warning bar; only the warning tone has one`);
  }
  return problems;
}

/** Row 23, in instances: every Dialog instance's surface, width, edge and bar. */
function dialogInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const tones = new Set<string>();
  for (const { where, instance, props } of PLACED["Overlay/Dialog"]) {
    const at = `Overlay/Dialog: ${where}`;
    const width = dialogWidth(props);
    if (!width) {
      problems.push(`${at}: no rule for Placement ${props.Placement} and Size ${props.Size}`);
      continue;
    }
    tones.add(`${props.Placement} ${props.Tone}`);
    if (paintVar(instance.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    if (boundId(instance, "width") !== size(k, width[0]).id || Math.abs(instance.width - width[1]) > 0.05) problems.push(`${at}: it isn't ${width[1]} wide, bound to ${width[0]}`);
    if (drawsStroke(instance)) problems.push(`${at}: it draws an edge`);
    if (drawsEffect(instance)) problems.push(`${at}: it draws a shadow`);
    const bar = instance.findChild((n) => n.type === "FRAME" && n.name === "Accent");
    if (!!bar && bar.visible !== (props.Tone === "warning")) problems.push(`${at}: its warning bar is ${bar.visible ? "shown" : "hidden"} in the ${props.Tone} tone`);
    if (!bar && props.Tone === "warning") problems.push(`${at}: the warning tone, but no warning bar`);
    // What a use puts in the slot wraps inside it: no text wider than the slot, none sized to its words.
    const slot = instance.findChild((n) => n.name === "Content") as FrameNode | null;
    for (const words of slot && "children" in slot ? slot.children : []) {
      if (words.type !== "TEXT") continue;
      if (words.textAutoResize === "WIDTH_AND_HEIGHT" || words.width > slot!.width + 0.05) {
        problems.push(`${at}: its slot's "${words.name}" ${words.textAutoResize === "WIDTH_AND_HEIGHT" ? "doesn't wrap" : "is wider than the slot"} (${Math.round(words.width)} wide in a ${Math.round(slot!.width)} slot)`);
      }
    }
  }
  for (const tone of ["center default", "center warning", "bottom default", "bottom warning"]) if (!tones.has(tone)) problems.push(`Overlay/Dialog: no ${tone} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 24. Processing timeline

/** Whether a frame draws a fill (a visible paint). */
const filled = (node: SceneNode | null) => !!node && "fills" in node && Array.isArray(node.fills) && (node.fills as Paint[]).some((f) => f.visible !== false);
/** Whether a frame draws a stroke (a visible paint with a width). */
const stroked = (node: SceneNode | null) => !!node && drawsStroke(node);

/** Row 24, in the set: see the header. */
function timelineProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const steps = ["Step 1", "Step 2", "Step 3", "Step 4"];
  for (const variant of variantsOf(set)) {
    const progress = Number(propsOf(variant).Progress);
    const at = `${set.name} / ${variant.name}`;
    if (!(progress >= 1 && progress <= 4)) {
      problems.push(`${at}: no rule for Progress ${propsOf(variant).Progress}`);
      continue;
    }
    if (variant.children.map((n) => n.name).join(",") !== steps.join(",")) problems.push(`${at}: its parts aren't ${steps.join(", ")}`);
    if (variant.layoutMode !== "HORIZONTAL") problems.push(`${at}: its steps aren't side by side`);
    if (filled(variant)) problems.push(`${at}: it has a fill; the timeline sits on its card's surface`);
    for (const [i, name] of steps.entries()) {
      const n = i + 1;
      const step = layerAt(variant, [name]) as FrameNode | null;
      const here = `${at} / ${name}`;
      if (!step) continue;
      if (step.layoutSizingHorizontal !== "FILL") problems.push(`${here}: it doesn't fill its share of the width`);
      if (step.children.map((c) => c.name).join(",") !== "Marker,Words") problems.push(`${here}: it doesn't hold Marker, then Words`);
      const marker = layerAt(variant, [name, "Marker"]) as FrameNode | null;
      if (!marker || marker.layoutMode !== "HORIZONTAL" || marker.children.map((c) => c.name).join(",") !== "Before,Mark,After") {
        problems.push(`${here}: its Marker isn't a horizontal frame holding Before, Mark, After`);
      }
      for (const [side, drawn] of [["Before", n > 1], ["After", n < 4]] as [string, boolean][]) {
        const line = layerAt(variant, [name, "Marker", side]) as FrameNode | null;
        if (!line) continue;
        if (line.layoutSizingHorizontal !== "FILL") problems.push(`${here}: its ${side} line doesn't fill its side`);
        if (drawn) {
          if (paintVar(line.strokes) !== color(k, "border/default").id || line.strokeBottomWeight === 0 || line.strokeTopWeight + line.strokeLeftWeight + line.strokeRightWeight !== 0) {
            problems.push(`${here}: its ${side} line isn't a border/default rule on its bottom only`);
          }
        } else if (stroked(line)) problems.push(`${here}: its ${side} line draws a rule; the ${n === 1 ? "first" : "last"} step has none on that side`);
      }
      const mark = layerAt(variant, [name, "Marker", "Mark"]) as FrameNode | null;
      if (!mark) continue;
      if (RADII.some((f) => boundId(mark, f) !== space(k, "radius/pill").id)) problems.push(`${here}: its mark isn't round (radius/pill)`);
      if (n <= progress) {
        if (paintVar(mark.fills) !== color(k, "status/success-solid").id || stroked(mark)) problems.push(`${here}: done, but its mark isn't the status/success-solid fill with no ring`);
        const glyph = layerAt(variant, [name, "Marker", "Mark", "Glyph"]);
        if (!drawsGlyph(glyph, "check") || glyphInk(glyph) !== color(k, "text/on-solid").id) problems.push(`${here}: done, but its mark doesn't hold the check glyph in text/on-solid`);
      } else {
        if (filled(mark) || paintVar(mark.strokes) !== color(k, "border/default").id) problems.push(`${here}: not done, but its mark isn't a border/default ring with no fill`);
        const number = layerAt(variant, [name, "Marker", "Mark", "Number"]);
        if (!number || number.type !== "TEXT" || number.characters !== String(n) || paintVar(number.fills) !== color(k, "text/muted").id) {
          problems.push(`${here}: not done, but its mark doesn't hold its number (${n}) in text/muted`);
        }
      }
      for (const [layer, ink] of [["Title", "text/primary"], ["Text", "text/muted"]]) {
        const text = layerAt(variant, [name, "Words", layer]);
        if (!text || text.type !== "TEXT") {
          problems.push(`${here}: no ${layer} text in its Words`);
          continue;
        }
        if (paintVar(text.fills) !== color(k, ink).id) problems.push(`${here}: its ${layer} isn't ${ink}`);
        if (text.textAlignHorizontal !== "CENTER" || text.layoutSizingHorizontal !== "FILL" || text.textAutoResize !== "HEIGHT" || text.textTruncation === "ENDING") {
          problems.push(`${here}: its ${layer} isn't centered, filling and wrapping`);
        }
      }
    }
  }
  return problems;
}

/** Row 24, in instances: every Processing timeline instance draws as many done marks as its Progress. */
function timelineInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const { where, instance, props } of PLACED["Data/Processing timeline"]) {
    const at = `Data/Processing timeline: ${where}`;
    const progress = Number(props.Progress);
    for (let n = 1; n <= 4; n++) {
      const mark = layerAt(instance as unknown as ComponentNode, [`Step ${n}`, "Marker", "Mark"]);
      const done = !!mark && paintVar((mark as FrameNode).fills) === color(k, "status/success-solid").id;
      if (done !== n <= progress) problems.push(`${at}: step ${n} is drawn ${done ? "done" : "not done"} at Progress ${props.Progress}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- 25. Summary card

/** Each tone's band: its fill and its rule. Written here. */
const CARD_BAND: Record<string, [string, string]> = {
  neutral: ["surface/subtle", "border/subtle"],
  success: ["status/info-surface", "status/success-border"],
};

/** Row 25, in the set: see the header. */
function summaryCardProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const slotProps = set.type === "COMPONENT_SET" ? Object.entries(set.componentPropertyDefinitions).filter(([key, d]) => d.type === "SLOT" && key.split("#")[0] === "Content") : [];
  if (slotProps.length !== 1) problems.push(`${set.name}: ${slotProps.length} Content slot properties, not 1`);
  const slotKey = slotProps[0]?.[0];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const band = CARD_BAND[p.Tone];
    if (!band) {
      problems.push(`${at}: no rule for Tone ${p.Tone}`);
      continue;
    }
    const success = p.Tone === "success";
    if (variant.children.map((n) => n.name).join(",") !== "Header,Content") problems.push(`${at}: its parts aren't Header, Content`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    if (RADII.some((f) => boundId(variant, f) !== space(k, "radius/md").id)) problems.push(`${at}: its corners aren't radius/md`);
    if (!variant.clipsContent) problems.push(`${at}: it doesn't clip its content (the band would pass its corners)`);
    if (paintVar(variant.strokes) !== color(k, "border/default").id || STROKE_WIDTHS.some((f) => (variant as unknown as Record<string, number>)[f] !== 1)) {
      problems.push(`${at}: no stroke/1 border/default edge on every side`);
    }
    if (variant.effects.length) problems.push(`${at}: it has an effect; a card has no shadow`);

    const header = layerAt(variant, ["Header"]) as FrameNode | null;
    if (!header || header.layoutMode !== "HORIZONTAL" || header.counterAxisAlignItems !== "CENTER") problems.push(`${at}: the band isn't a horizontal frame, its items centered`);
    else {
      if (paintVar(header.fills) !== color(k, band[0]).id) problems.push(`${at}: the band's fill isn't ${band[0]}`);
      if (paintVar(header.strokes) !== color(k, band[1]).id || header.strokeBottomWeight === 0 || header.strokeTopWeight + header.strokeLeftWeight + header.strokeRightWeight !== 0) {
        problems.push(`${at}: the band's rule isn't ${band[1]} on its bottom only`);
      }
      if (header.children.map((n) => n.name).join(",") !== "Heading,Detail") problems.push(`${at}: the band doesn't hold Heading, then Detail`);
    }
    const title = layerAt(variant, ["Header", "Heading", "Title"]);
    if (!title || title.type !== "TEXT") problems.push(`${at}: no Title text in the band`);
    else {
      if (title.componentPropertyReferences?.characters?.split("#")[0] !== "Title") problems.push(`${at}: the title isn't referenced by Title`);
      if (paintVar(title.fills) !== color(k, "text/primary").id) problems.push(`${at}: the title isn't text/primary`);
      if (title.textTruncation !== "ENDING" || title.layoutSizingHorizontal !== "FILL") problems.push(`${at}: the title doesn't fill the heading and truncate`);
    }
    const message = layerAt(variant, ["Header", "Heading", "Message"]) as FrameNode | null;
    if (!message) problems.push(`${at}: no Message in the heading`);
    else {
      if (message.componentPropertyReferences?.visible?.split("#")[0] !== "Show message") problems.push(`${at}: the message isn't shown by Show message`);
      if (message.visible) problems.push(`${at}: the message shows in the main; Show message is off by default`);
      const items = message.children.map((n) => n.name).join(",");
      const want = success ? "Icon,Text" : "Text";
      if (items !== want) problems.push(`${at}: the message holds ${items || "nothing"}, not ${want}`);
      if (success) {
        const glyph = layerAt(variant, ["Header", "Heading", "Message", "Icon", "Glyph"]);
        if (!drawsGlyph(glyph, "success") || glyphInk(glyph) !== color(k, "status/success-icon").id) problems.push(`${at}: the message's sign isn't the success glyph in status/success-icon`);
      }
      const text = layerAt(variant, ["Header", "Heading", "Message", "Text"]);
      if (!text || text.type !== "TEXT") problems.push(`${at}: no Text in the message`);
      else {
        if (text.componentPropertyReferences?.characters?.split("#")[0] !== "Message") problems.push(`${at}: the message's text isn't referenced by Message`);
        if (paintVar(text.fills) !== color(k, "text/primary").id) problems.push(`${at}: the message's text isn't text/primary`);
        if (text.layoutSizingHorizontal !== "FILL" || text.textAutoResize !== "HEIGHT" || text.textTruncation === "ENDING") problems.push(`${at}: the message's text doesn't fill and wrap`);
      }
    }
    const detail = layerAt(variant, ["Header", "Detail"]);
    if (!detail || detail.type !== "TEXT") problems.push(`${at}: no Detail text in the band`);
    else {
      const refs = detail.componentPropertyReferences;
      if (refs?.characters?.split("#")[0] !== "Detail" || refs?.visible?.split("#")[0] !== "Show detail") problems.push(`${at}: the detail isn't referenced by Detail and shown by Show detail`);
      if (detail.visible) problems.push(`${at}: the detail shows in the main; Show detail is off by default`);
      if (paintVar(detail.fills) !== color(k, "text/primary").id) problems.push(`${at}: the detail isn't text/primary`);
      if (detail.textTruncation === "ENDING") problems.push(`${at}: the detail truncates; it's never shortened`);
    }
    const slot = layerAt(variant, ["Content"]);
    if (!slot || slot.type !== "SLOT") problems.push(`${at}: "Content" isn't a slot`);
    else if ((slot as unknown as { componentPropertyReferences: { slotContentId?: string } | null }).componentPropertyReferences?.slotContentId !== slotKey) {
      problems.push(`${at}: its slot doesn't reference the set's Content property`);
    }
  }
  return problems;
}

/** Row 25, in instances: every Summary card instance's surface, edge and band. */
function summaryCardInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const tones = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Summary card"]) {
    const at = `Data/Summary card: ${where}`;
    const band = CARD_BAND[props.Tone];
    if (!band) {
      problems.push(`${at}: no rule for Tone ${props.Tone}`);
      continue;
    }
    tones.add(props.Tone);
    if (paintVar(instance.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    if (paintVar(instance.strokes) !== color(k, "border/default").id || !drawsStroke(instance)) problems.push(`${at}: it doesn't draw its border/default edge`);
    const header = instance.findChild((n) => n.type === "FRAME" && n.name === "Header") as FrameNode | null;
    if (!header || paintVar(header.fills) !== color(k, band[0]).id || paintVar(header.strokes) !== color(k, band[1]).id) problems.push(`${at}: its band isn't ${band[0]} over ${band[1]}`);
  }
  for (const tone of Object.keys(CARD_BAND)) if (!tones.has(tone)) problems.push(`Data/Summary card: no ${tone} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 26. Order fund row

/** A text layer's property reference for `field`, without its key's suffix. */
const refOf = (node: SceneNode | null, field: "characters" | "visible") => node?.componentPropertyReferences?.[field]?.split("#")[0];

/** Whether a frame's rule is `rule` on exactly `sides` ("top,bottom", "bottom"), or no rule at all when `rule` is null. */
function ruleProblem(node: FrameNode | ComponentNode, rule: string | null, sides: string): string | null {
  const k = theKit();
  if (rule === null) return stroked(node) ? "it draws a rule; this kind has none" : null;
  const want = sides.split(",");
  const weights: Record<string, number> = { top: node.strokeTopWeight, bottom: node.strokeBottomWeight, left: node.strokeLeftWeight, right: node.strokeRightWeight };
  const ok = paintVar(node.strokes) === color(k, rule).id && Object.entries(weights).every(([side, w]) => (want.indexOf(side) >= 0) === w > 0);
  return ok ? null : `its rule isn't ${rule} on its ${sides.replace(",", " and ")} only`;
}

/** Row 26, in the set: see the header. */
async function orderRowProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const kind = propsOf(variant).Kind;
    const at = `${set.name} / ${variant.name}`;
    const look = ORDER_ROW_LOOK[kind];
    if (!look) {
      problems.push(`${at}: no rule for Kind ${kind}`);
      continue;
    }
    if (variant.children.map((n) => n.name).join(",") !== ORDER_ROW_CELLS.join(",")) problems.push(`${at}: its cells aren't ${ORDER_ROW_CELLS.join(", ")}`);
    if (variant.layoutMode !== "HORIZONTAL") problems.push(`${at}: its cells aren't side by side`);
    if (look[0] === null ? filled(variant) : paintVar(variant.fills) !== color(k, look[0]).id) problems.push(`${at}: its fill isn't ${look[0] ?? "none"}`);
    const rule = ruleProblem(variant, look[1], look[2]);
    if (rule) problems.push(`${at}: ${rule}`);
    for (const name of ORDER_ROW_CELLS) {
      const cell = layerAt(variant, [name]) as FrameNode | null;
      if (!cell) continue;
      const w = ORDER_ROW_WIDTHS[name];
      if (w === undefined ? cell.layoutSizingHorizontal !== "FILL" : Math.abs(cell.width - w) > 0.05) problems.push(`${at}: ${name} isn't ${w ?? "filling the rest"}${w ? " wide" : ""}`);
      if (["Amount", "Gain loss", "Est tax"].indexOf(name) >= 0 && cell.primaryAxisAlignItems !== "MAX") problems.push(`${at}: ${name}'s content isn't at the right`);
    }
    if (refOf(layerAt(variant, ["Est tax"]), "visible") !== "Show est tax") problems.push(`${at}: Est tax isn't shown by Show est tax`);
    const text = (path: string[]) => {
      const n = layerAt(variant, path);
      return n && n.type === "TEXT" ? n : null;
    };
    if (kind === "header") {
      for (const name of ORDER_ROW_CELLS) {
        const label = text([name, "Label"]);
        if (!label || label.characters !== ORDER_ROW_HEADINGS[name] || paintVar(label.fills) !== color(k, "text/primary").id) problems.push(`${at}: ${name}'s heading isn't "${ORDER_ROW_HEADINGS[name]}" in text/primary`);
      }
    } else if (kind === "row") {
      const symbol = text(["Fund", "Symbol"]);
      if (!symbol || paintVar(symbol.fills) !== color(k, "text/link").id || refOf(symbol, "characters") !== "Symbol") problems.push(`${at}: the symbol isn't text/link (drawn as Link md), referenced by Symbol`);
      const fundName = text(["Fund", "Fund name"]);
      if (!fundName || paintVar(fundName.fills) !== color(k, "text/muted").id || refOf(fundName, "characters") !== "Fund name" || fundName.textTruncation !== "ENDING") {
        problems.push(`${at}: the fund's name isn't text/muted, truncating, referenced by Fund name`);
      }
      for (const [cell, ink, prop] of [["Method", "text/muted", "Method"], ["Amount", "text/primary", "Amount"], ["Est tax", "text/primary", "Est tax"]]) {
        const value = text([cell, "Value"]);
        if (!value || paintVar(value.fills) !== color(k, ink).id || refOf(value, "characters") !== prop) problems.push(`${at}: ${cell}'s value isn't ${ink}, referenced by ${prop}`);
        else if (cell !== "Method" && value.textTruncation === "ENDING") problems.push(`${at}: ${cell}'s value truncates; figures never do`);
      }
      const figure = layerAt(variant, ["Gain loss", "Value"]) as InstanceNode | null;
      const main = figure?.type === "INSTANCE" ? await mainOf(figure) : null;
      if (!figure || figure.type !== "INSTANCE" || !figure.isExposedInstance) problems.push(`${at}: the gain or loss isn't an exposed Figure instance`);
      else if (typeof main === "string") problems.push(`${at}: the gain or loss: ${main}`);
      else if (main?.parent?.name !== "Data/Figure" || main.name.indexOf("Size=medium") < 0) problems.push(`${at}: the gain or loss isn't a medium Figure`);
    } else {
      const label = text(["Fund", "Label"]);
      if (!label || label.characters !== "Total" || paintVar(label.fills) !== color(k, "text/primary").id) problems.push(`${at}: the fund cell doesn't say "Total" in text/primary`);
      const amount = text(["Amount", "Value"]);
      if (!amount || refOf(amount, "characters") !== "Amount" || paintVar(amount.fills) !== color(k, "text/primary").id) problems.push(`${at}: the amount isn't text/primary, referenced by Amount`);
      for (const name of ["Method", "Gain loss", "Est tax"]) if (((layerAt(variant, [name]) as FrameNode | null)?.children.length ?? 0) > 0) problems.push(`${at}: ${name} isn't empty in the total`);
    }
  }
  return problems;
}

/** Row 26, in instances: each Order fund row instance's fill by kind, and a row's Figure in its value's direction. */
async function orderRowInstanceProblems(): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const kinds = new Set<string>();
  // A table: the rows that share a frame, and whether each shows Est. tax.
  const tables = new Map<string, { where: string; shown: Set<boolean> }>();
  for (const { where, instance, props } of PLACED["Data/Order fund row"]) {
    const at = `Data/Order fund row: ${where}`;
    if (instance.parent) {
      const table = tables.get(instance.parent.id) ?? { where: where.slice(0, where.lastIndexOf(" › ")), shown: new Set<boolean>() };
      table.shown.add(boolProp(instance, "Show est tax") !== false);
      tables.set(instance.parent.id, table);
    }
    const look = ORDER_ROW_LOOK[props.Kind];
    if (!look) {
      problems.push(`${at}: no rule for Kind ${props.Kind}`);
      continue;
    }
    kinds.add(props.Kind);
    if (look[0] === null ? filled(instance) : paintVar(instance.fills) !== color(k, look[0]).id) problems.push(`${at}: its fill isn't ${look[0] ?? "none"}`);
    if (props.Kind !== "row") continue;
    const figure = instance.findOne((n) => n.type === "INSTANCE" && n.name === "Value" && n.parent?.name === "Gain loss") as InstanceNode | null;
    const main = figure ? await mainOf(figure) : null;
    const value = (figure?.findOne((n) => n.type === "TEXT" && n.name === "Value") as TextNode | null)?.characters ?? "";
    const want = value.startsWith("+") ? "gain" : /^[−-]/.test(value) ? "loss" : "none";
    if (!main || typeof main === "string") problems.push(`${at}: its gain or loss has no Figure to read`);
    else if (main.name.indexOf(`Direction=${want}`) < 0) problems.push(`${at}: its gain or loss "${value}" is drawn ${main.name}, not Direction=${want}`);
  }
  for (const kind of Object.keys(ORDER_ROW_LOOK)) if (!kinds.has(kind)) problems.push(`Data/Order fund row: no ${kind} instance on any page to read`);
  for (const { where, shown } of tables.values()) {
    if (shown.size > 1) problems.push(`Data/Order fund row: ${where}: its rows mix Est. tax shown and hidden; a table shows it in every row or in none`);
  }
  const whole = [...tables.values()].filter((t) => t.shown.size === 1);
  for (const shows of [true, false]) {
    if (!whole.some((t) => t.shown.has(shows))) problems.push(`Data/Order fund row: no table ${shows ? "with" : "without"} Est. tax on any page to read`);
  }
  return problems;
}

// ---------------------------------------------------------------- 27. Order entry

/** Row 27, in the component: see the header. */
async function orderEntryProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const at = set.name;
  const entry = set.type === "COMPONENT" ? set : null;
  if (!entry) return [`${at}: it isn't a single component`];
  const slotProps = Object.entries(entry.componentPropertyDefinitions).filter(([, d]) => d.type === "SLOT");
  if (slotProps.length !== 1 || slotProps[0][0].split("#")[0] !== "Funds") problems.push(`${at}: its slot properties are ${slotProps.map(([key]) => key.split("#")[0]).join(", ") || "none"}, not Funds`);
  if (entry.children.map((n) => n.name).join(",") !== "Header,Funds,Totals,Settlement") problems.push(`${at}: its parts aren't Header, Funds, Totals, Settlement`);
  if (filled(entry) || stroked(entry)) problems.push(`${at}: it has a fill or an edge; an entry sits on its card's surface`);
  const text = (path: string[]) => {
    const n = layerAt(entry, path);
    return n && n.type === "TEXT" ? n : null;
  };
  const header = layerAt(entry, ["Header"]) as FrameNode | null;
  if (!header || header.layoutMode !== "HORIZONTAL" || header.counterAxisAlignItems !== "CENTER" || header.children.map((n) => n.name).join(",") !== "Identity,Status") {
    problems.push(`${at}: the header isn't a horizontal frame, centered, holding Identity, then Status`);
  }
  const date = text(["Header", "Identity", "Date"]);
  if (!date || refOf(date, "characters") !== "Date" || paintVar(date.fills) !== color(k, "text/primary").id) problems.push(`${at}: the date isn't text/primary, referenced by Date`);
  const numberLabel = text(["Header", "Identity", "Number", "Label"]);
  const numberValue = text(["Header", "Identity", "Number", "Value"]);
  if (!numberLabel || numberLabel.characters !== "Order number" || paintVar(numberLabel.fills) !== color(k, "text/muted").id) problems.push(`${at}: the number's label isn't "Order number" in text/muted`);
  if (!numberValue || refOf(numberValue, "characters") !== "Order number" || paintVar(numberValue.fills) !== color(k, "text/muted").id) problems.push(`${at}: the order number isn't text/muted, referenced by Order number`);
  const status = layerAt(entry, ["Header", "Status"]) as InstanceNode | null;
  const statusMain = status?.type === "INSTANCE" ? await mainOf(status) : null;
  if (!status || status.type !== "INSTANCE" || !status.isExposedInstance) problems.push(`${at}: the status isn't an exposed Badge instance`);
  else if (typeof statusMain === "string") problems.push(`${at}: the status: ${statusMain}`);
  else if (statusMain?.parent?.name !== "Data/Badge" || statusMain.name !== "Tone=success, Icon=check") problems.push(`${at}: the status isn't a success Badge with the check`);
  else {
    const label = (status.findOne((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null)?.characters;
    if (label !== "Executed") problems.push(`${at}: the status says "${label}", not "Executed"`);
  }
  const slot = layerAt(entry, ["Funds"]);
  if (!slot || slot.type !== "SLOT") problems.push(`${at}: "Funds" isn't a slot`);
  else {
    if ((slot as unknown as { componentPropertyReferences: { slotContentId?: string } | null }).componentPropertyReferences?.slotContentId !== slotProps[0]?.[0]) problems.push(`${at}: its slot doesn't reference the Funds property`);
    problems.push(...(await slotRowProblems(at, slot as unknown as FrameNode)));
  }
  const totals = layerAt(entry, ["Totals"]) as FrameNode | null;
  if (!totals || totals.layoutMode !== "HORIZONTAL" || totals.primaryAxisAlignItems !== "SPACE_BETWEEN" || totals.children.map((n) => n.name).join(",") !== "Sale,Tax") {
    problems.push(`${at}: the totals aren't a horizontal frame holding Sale and Tax at either end`);
  } else {
    const rule = ruleProblem(totals, "border/default", "top");
    if (rule) problems.push(`${at}: the totals: ${rule}`);
  }
  for (const [path, prop] of [[["Sale", "Total sold"], "Total sold"], [["Sale", "Net taxable gain"], "Net taxable gain"], [["Tax", "Est net tax"], "Est net tax"]] as [string[], string][]) {
    const label = text(["Totals", ...path, "Label"]);
    const value = text(["Totals", ...path, "Value"]);
    if (!label || paintVar(label.fills) !== color(k, "text/muted").id) problems.push(`${at}: ${prop}'s label isn't text/muted`);
    if (!value || refOf(value, "characters") !== prop || paintVar(value.fills) !== color(k, "text/primary").id || value.textTruncation === "ENDING") {
      problems.push(`${at}: ${prop}'s value isn't text/primary, whole, referenced by ${prop}`);
    }
  }
  const rate = text(["Totals", "Tax", "Rate", "Value"]);
  const word = text(["Totals", "Tax", "Rate", "Word"]);
  if (!rate || refOf(rate, "characters") !== "Effective rate" || paintVar(rate.fills) !== color(k, "text/muted").id) problems.push(`${at}: the rate isn't text/muted, referenced by Effective rate`);
  if (!word || word.characters !== "effective") problems.push(`${at}: the rate isn't followed by "effective"`);
  const settlement = text(["Settlement", "Text"]);
  if (!settlement || refOf(settlement, "characters") !== "Settlement" || paintVar(settlement.fills) !== color(k, "text/muted").id || settlement.layoutSizingHorizontal !== "FILL" || settlement.textAutoResize !== "HEIGHT") {
    problems.push(`${at}: the settlement isn't text/muted, filling and wrapping, referenced by Settlement`);
  }
  return problems;
}

/** A Funds slot's rows: an Order fund row header first, then at least one row, nothing else (each row's main read from it). */
async function slotRowProblems(at: string, slot: FrameNode): Promise<string[]> {
  const kinds: string[] = [];
  for (const n of slot.children) {
    const main = n.type === "INSTANCE" ? await mainOf(n) : null;
    kinds.push(main && typeof main !== "string" && main.parent?.name === "Data/Order fund row" ? propsOf(main).Kind : `"${n.name}"`);
  }
  return kinds[0] === "header" && kinds.length > 1 && kinds.slice(1).every((x) => x === "row") ? [] : [`${at}: its Funds slot holds ${kinds.join(", ") || "nothing"}, not a header and then rows`];
}

/** Row 27, in instances: every Order entry instance's slot holds a header, then rows. */
async function orderEntryInstanceProblems(): Promise<string[]> {
  const problems: string[] = [];
  for (const { where, instance } of PLACED["Data/Order entry"]) {
    const slot = instance.findChild((n) => n.name === "Funds") as FrameNode | null;
    if (!slot) problems.push(`Data/Order entry: ${where}: no Funds slot`);
    else problems.push(...(await slotRowProblems(`Data/Order entry: ${where}`, slot)));
  }
  if (!PLACED["Data/Order entry"].length) problems.push("Data/Order entry: no instance on any page to read");
  return problems;
}

// ---------------------------------------------------------------- 28. Account group

/** The taxable account's band and the traditional IRA's badge, the set's defaults (definitions/sample.ts). */
const ACCOUNT = accountValues("taxable");
const ACCOUNT_RMD = accountValues("traditional IRA").badge;

/** The account's texts: path under the band, property, ink, the default it says. */
const ACCOUNT_TEXTS: [string[], string, string, string][] = [
  [["Identity", "Account", "Name"], "Account name", "text/primary", ACCOUNT.accountName],
  [["Identity", "Account", "Number"], "Account number", "text/muted-on-tint", ACCOUNT.accountNumber],
  [["Summary", "Allocation"], "Allocation", "text/muted-on-tint", ACCOUNT.allocation],
  [["Summary", "End", "Balance"], "Balance", "text/primary", ACCOUNT.balance],
];

/** Row 28, in the set: see the header. */
async function accountGroupProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const slotProps = set.type === "COMPONENT_SET" ? Object.entries(set.componentPropertyDefinitions).filter(([, d]) => d.type === "SLOT") : [];
  if (slotProps.length !== 1 || slotProps[0][0].split("#")[0] !== "Funds") problems.push(`${set.name}: its slot properties are ${slotProps.map(([key]) => key.split("#")[0]).join(", ") || "none"}, not Funds`);
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const expanded = p.Expanded === "true";
    const readOnly = p["Read only"] === "true";
    const want = expanded ? "Band,Funds" : "Band";
    if (variant.children.map((n) => n.name).join(",") !== want) problems.push(`${at}: its parts aren't ${want.replace(",", ", ")}`);
    if (Math.abs(variant.width - 1375) > 0.05) problems.push(`${at}: it isn't 1375 wide`);
    if (filled(variant)) problems.push(`${at}: it has a fill; the band and the rows have their own`);
    const edge = ruleProblem(variant, "border/subtle", "top,right,bottom,left");
    if (edge) problems.push(`${at}: its edge: ${edge}`);
    if (variant.strokesIncludedInLayout) problems.push(`${at}: its edge counts in the layout`);
    if (RADII.some((r) => boundId(variant, r) !== space(k, "radius/none").id)) problems.push(`${at}: its corners aren't square (radius/none)`);
    const band = layerAt(variant, ["Band"]) as FrameNode | null;
    if (!band || band.type !== "FRAME" || band.layoutMode !== "HORIZONTAL" || band.counterAxisAlignItems !== "CENTER" || band.primaryAxisAlignItems !== "SPACE_BETWEEN" || band.children.map((n) => n.name).join(",") !== "Identity,Summary") {
      problems.push(`${at}: the band isn't a horizontal frame, centered, holding Identity and Summary at either end`);
      continue;
    }
    if (paintVar(band.fills) !== color(k, "surface/subtle").id || stroked(band)) problems.push(`${at}: the band isn't surface/subtle with no stroke`);
    if (layerAt(band, ["Identity"])?.type !== "FRAME" || (layerAt(band, ["Identity"]) as FrameNode).children.map((n) => n.name).join(",") !== "Radio,Account,Badge") {
      problems.push(`${at}: Identity doesn't hold Radio, Account, Badge`);
    }
    const radio = await nestedAt(variant, ["Band", "Identity", "Radio"], "Controls/Radio", at, problems);
    if (radio) {
      const state = readOnly ? "default" : p.State;
      if (radio.props.Checked !== p.Selected || radio.props.State !== state) problems.push(`${at}: its Radio is Checked=${radio.props.Checked}, State=${radio.props.State}, not Checked=${p.Selected}, State=${state}`);
      if (radio.instance.isExposedInstance) problems.push(`${at}: its Radio is exposed; its value is the variant's`);
      if (radio.instance.findChild((n) => n.name === "Label")?.visible) problems.push(`${at}: its Radio shows its label`);
    }
    for (const [path, prop, ink, words] of ACCOUNT_TEXTS) {
      const t = layerAt(band, path);
      if (!t || t.type !== "TEXT" || refOf(t, "characters") !== prop) {
        problems.push(`${at}: ${path[path.length - 1]} isn't a text layer referenced by ${prop}`);
        continue;
      }
      if (paintVar(t.fills) !== color(k, ink).id) problems.push(`${at}: ${path[path.length - 1]} isn't ${ink}`);
      if (t.textTruncation === "ENDING") problems.push(`${at}: ${path[path.length - 1]} truncates; Figma shows the wide form, whole`);
      if (t.characters !== words) problems.push(`${at}: ${path[path.length - 1]} says "${t.characters}", not the taxable account's "${words}"`);
    }
    const badge = await nestedAt(variant, ["Band", "Identity", "Badge"], "Data/Badge", at, problems);
    if (badge) {
      if (!badge.instance.isExposedInstance) problems.push(`${at}: its Badge isn't exposed`);
      if (badge.props.Tone !== "warning" || badge.props.Icon !== "clock") problems.push(`${at}: its Badge isn't warning with the clock`);
      const label = (badge.instance.findOne((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null)?.characters;
      if (label !== ACCOUNT_RMD) problems.push(`${at}: its Badge says "${label}", not "${ACCOUNT_RMD}"`);
      if (refOf(badge.instance, "visible") !== "Show badge" || badge.instance.visible) problems.push(`${at}: its Badge isn't shown by Show badge and hidden in the main`);
    }
    const chevron = layerAt(band, ["Summary", "End", "Chevron"]) as FrameNode | null;
    if (layerAt(band, ["Summary"])?.type !== "FRAME" || (layerAt(band, ["Summary"]) as FrameNode).children.map((n) => n.name).join(",") !== "Allocation,End") problems.push(`${at}: Summary doesn't hold Allocation, End`);
    if (layerAt(band, ["Summary", "End"])?.type !== "FRAME" || (layerAt(band, ["Summary", "End"]) as FrameNode).children.map((n) => n.name).join(",") !== "Balance,Chevron") problems.push(`${at}: End doesn't hold Balance, Chevron`);
    if (!chevron || chevron.type !== "FRAME") {
      problems.push(`${at}: no Chevron frame`);
      continue;
    }
    if (refOf(chevron, "visible") !== "Show chevron" || !chevron.visible) problems.push(`${at}: the chevron isn't shown by Show chevron, on in the main`);
    const icon = chevron.findChild((n) => n.name === "Icon") as FrameNode | null;
    if (!icon || glyphInk(icon) !== color(k, "text/primary").id || !drawsGlyph(icon, "chevron")) problems.push(`${at}: the chevron's Icon isn't the chevron glyph in text/primary`);
    else if ((Math.abs(icon.rotation) > 90) !== expanded) problems.push(`${at}: the chevron is ${expanded ? "not turned over though open" : "turned over though closed"}`);
    const pressed = readOnly && p.State === "hover";
    if (pressed ? paintVar(chevron.fills) !== color(k, "surface/pressed").id : filled(chevron)) problems.push(`${at}: the chevron's area ${pressed ? "isn't surface/pressed" : "has a fill"}`);
    if (hasRing(chevron) !== (readOnly && p.State === "focus")) problems.push(`${at}: the chevron's focus ring doesn't follow Read only and State`);
    if (expanded) {
      const slot = layerAt(variant, ["Funds"]);
      if (!slot || slot.type !== "SLOT") problems.push(`${at}: "Funds" isn't a slot`);
      else {
        if ((slot as unknown as { componentPropertyReferences: { slotContentId?: string } | null }).componentPropertyReferences?.slotContentId !== slotProps[0]?.[0]) problems.push(`${at}: its slot doesn't reference the Funds property`);
        problems.push(...(await fundsSlotProblems(at, slot as unknown as FrameNode)));
      }
    }
  }
  return problems;
}

/** A Funds slot's rows: a Fund table header first, then at least one Fund row, nothing else (each row's main read from it). */
async function fundsSlotProblems(at: string, slot: FrameNode): Promise<string[]> {
  const kinds: string[] = [];
  for (const n of slot.children) {
    const main = n.type === "INSTANCE" ? await mainOf(n) : null;
    if (!main || typeof main === "string") kinds.push(`"${n.name}"`);
    else kinds.push(main.name === "Data/Fund table header" ? "header" : main.parent?.name === "Data/Fund row" ? "row" : `"${n.name}"`);
  }
  return kinds[0] === "header" && kinds.length > 1 && kinds.slice(1).every((x) => x === "row") ? [] : [`${at}: its Funds slot holds ${kinds.join(", ") || "nothing"}, not a Fund table header and then Fund rows`];
}

/**
 * Row 28, in instances: every Account group instance's band, its slot by Expanded, its Radio by Selected. Each slot row's
 * main is read from the row itself as the slot's children give it (in the build that places the rows, their ids by this
 * route differ from a page search's, so an id-keyed lookup missed them on first builds).
 */
async function accountGroupInstanceProblems(): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Account group"]) {
    const at = `Data/Account group: ${where}`;
    seen.add(props.Selected === "true" ? "selected" : "unselected");
    if (props["Read only"] === "true") seen.add("read only");
    const band = instance.findChild((n) => n.name === "Band") as FrameNode | null;
    if (!band || paintVar(band.fills) !== color(k, "surface/subtle").id) problems.push(`${at}: its band isn't surface/subtle`);
    const slot = instance.findChild((n) => n.name === "Funds");
    if (!!slot !== (props.Expanded === "true")) problems.push(`${at}: its funds ${slot ? "show though closed" : "don't show though open"}`);
    const modes = new Set<string>();
    for (const row of slot && "children" in slot ? slot.children : []) {
      const main = row.type === "INSTANCE" ? await mainOf(row) : null;
      if (main && typeof main !== "string" && main.parent?.name === "Data/Fund row") modes.add(propsOf(main).Mode);
    }
    if (["automated", "active", "inactive"].every((m) => modes.has(m))) seen.add("every fund mode");
    const radio = band?.findOne((n) => n.type === "INSTANCE" && n.name === "Radio") as InstanceNode | null;
    const main = radio ? await mainOf(radio) : null;
    if (!main || typeof main === "string" || propsOf(main).Checked !== props.Selected) problems.push(`${at}: its Radio isn't Checked=${props.Selected}`);
  }
  for (const what of ["selected", "unselected", "read only"]) if (!seen.has(what)) problems.push(`Data/Account group: no ${what} instance on any page to read`);
  if (!seen.has("every fund mode")) problems.push("Data/Account group: no instance on any page whose funds include an automated, an active and an inactive Fund row");
  return problems;
}

// ---------------------------------------------------------------- 29–34. The shell

/** A frame's children's names, comma-joined, for "holds A, B" rules. */
const childNames = (node: SceneNode | null) => (node && "children" in node ? (node as FrameNode).children.map((n) => n.name).join(",") : "");

/** Whether a text layer at `path` is referenced by `prop` and drawn in `ink`; problems otherwise. */
function textAt(owner: ComponentNode, path: string[], prop: string, ink: string, at: string, problems: string[]): TextNode | null {
  const k = theKit();
  const t = layerAt(owner, path);
  const name = path[path.length - 1];
  if (!t || t.type !== "TEXT" || refOf(t, "characters") !== prop) {
    problems.push(`${at}: ${name} isn't a text layer referenced by ${prop}`);
    return null;
  }
  if (paintVar(t.fills) !== color(k, ink).id) problems.push(`${at}: ${name} isn't ${ink}`);
  return t;
}

/** Row 29: the Page title's parts, its words and its nested toggle and beacon. */
async function pageTitleProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const at = set.name;
    if (childNames(variant) !== "Title,Mode") problems.push(`${at}: its parts aren't Title, Mode`);
    if (variant.layoutMode !== "HORIZONTAL" || variant.primaryAxisAlignItems !== "SPACE_BETWEEN" || variant.counterAxisAlignItems !== "CENTER") {
      problems.push(`${at}: it isn't horizontal with its parts at either end, centered`);
    }
    if (Math.abs(variant.width - 1375) > 0.05) problems.push(`${at}: it isn't 1375 wide`);
    if (filled(variant) || stroked(variant)) problems.push(`${at}: it has a fill or a stroke`);
    const title = textAt(variant, ["Title"], "Title", "text/primary", at, problems);
    if (title && title.textTruncation === "ENDING") problems.push(`${at}: the title truncates; it wraps, never shortened`);
    const mode = layerAt(variant, ["Mode"]) as FrameNode | null;
    if (!mode || mode.type !== "FRAME" || mode.layoutMode !== "HORIZONTAL" || mode.counterAxisAlignItems !== "CENTER" || childNames(mode) !== "Toggle,Beacon") {
      problems.push(`${at}: Mode isn't a horizontal frame, centered, holding Toggle, Beacon`);
      continue;
    }
    if (refOf(mode, "visible") !== "Show mode toggle") problems.push(`${at}: Mode isn't shown by Show mode toggle`);
    const toggle = await nestedAt(variant, ["Mode", "Toggle"], "Controls/Segmented control", at, problems);
    if (toggle) {
      if (!toggle.instance.isExposedInstance) problems.push(`${at}: its toggle isn't exposed`);
      if (toggle.props.Size !== "md") problems.push(`${at}: its toggle isn't md`);
      const labels = ["Segment 1", "Segment 2"].map((s) => (toggle.instance.findOne((n) => n.type === "TEXT" && n.name === "Label" && n.parent?.name === s) as TextNode | null)?.characters);
      if (labels.join(",") !== "Automated,Manual") problems.push(`${at}: its toggle says ${labels.join(" / ")}, not Automated / Manual`);
    }
    const beacon = await nestedAt(variant, ["Mode", "Beacon"], "Feedback/Coach mark", at, problems);
    if (beacon) {
      if (beacon.props.Expanded !== "false" || beacon.props.State !== "default") problems.push(`${at}: its beacon isn't closed and at rest`);
      if (beacon.instance.isExposedInstance) problems.push(`${at}: its beacon is exposed`);
      if (refOf(beacon.instance, "visible") !== "Show coach mark") problems.push(`${at}: its beacon isn't shown by Show coach mark`);
    }
  }
  return problems;
}

/** Row 30: each Header link variant's icon, label and focus ring. */
function headerLinkProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const want = p.State === "focus" ? "Icon,Label,Focus ring" : "Icon,Label";
    if (childNames(variant) !== want) problems.push(`${at}: its parts aren't ${want.split(",").join(", ")}`);
    if (filled(variant)) problems.push(`${at}: it has a fill`);
    const icon = layerAt(variant, ["Icon"]);
    const path = HEADER_ICONS[p.Icon as keyof typeof HEADER_ICONS];
    if (!icon || icon.type !== "FRAME" || !path || icon.getPluginData("svg").indexOf(path) < 0) problems.push(`${at}: its Icon isn't the ${p.Icon} header icon`);
    else if (glyphInk(icon) !== color(k, "text/primary").id) problems.push(`${at}: its icon isn't text/primary`);
    textAt(variant, ["Label"], "Label", "text/primary", at, problems);
  }
  return problems;
}

/** Whether a Top item's line shows: current, open or under the pointer (written here, not read from the spec). */
const topLineShown = (p: Record<string, string>) => p.Current === "true" || p.Expanded === "true" || p.State === "hover";

/** Row 31, in the set: each Top item variant's parts, line, chevron, focus ring and menu. */
async function topItemProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const expanded = p.Expanded === "true";
    const want = ["Content", "Line", ...(p.State === "focus" && !expanded ? ["Focus ring"] : []), ...(expanded ? ["Menu"] : [])].join(",");
    if (childNames(variant) !== want) problems.push(`${at}: its parts aren't ${want.split(",").join(", ")}`);
    if (filled(variant)) problems.push(`${at}: it has a fill`);
    if (childNames(layerAt(variant, ["Content"])) !== "Label,Chevron") problems.push(`${at}: Content doesn't hold Label, Chevron`);
    textAt(variant, ["Content", "Label"], "Label", "text/primary", at, problems);
    const chevron = layerAt(variant, ["Content", "Chevron"]);
    if (!drawsGlyph(chevron, "chevron") || glyphInk(chevron) !== color(k, "text/primary").id) problems.push(`${at}: Chevron isn't the chevron glyph in text/primary`);
    else {
      if (refOf(chevron, "visible") !== "Show chevron") problems.push(`${at}: Chevron isn't shown by Show chevron`);
      if ((Math.abs((chevron as FrameNode).rotation) > 90) !== expanded) problems.push(`${at}: the chevron is ${expanded ? "not turned over though open" : "turned over though closed"}`);
    }
    const line = layerAt(variant, ["Line"]);
    const ink = topLineShown(p) ? color(k, "text/primary").id : undefined;
    if (!line || (ink ? paintVar((line as FrameNode).fills) !== ink : filled(line))) problems.push(`${at}: its line ${ink ? "isn't text/primary" : "has a fill"}`);
    if (!expanded) continue;
    const menu = layerAt(variant, ["Menu"]) as InstanceNode | null;
    if (!menu || menu.type !== "INSTANCE" || !menu.visible) {
      problems.push(`${at}: no visible Popover instance "Menu"`);
      continue;
    }
    const main = await mainOf(menu);
    if (typeof main === "string" || main.name !== "Overlay/Popover") problems.push(`${at}: its Menu isn't an Overlay/Popover instance`);
    if (!menu.isExposedInstance) problems.push(`${at}: its Menu isn't exposed`);
    if (boundId(menu, "width") !== size(k, "size/200").id || Math.abs(menu.width - 200) > 0.05) problems.push(`${at}: its Menu isn't 200 wide, bound to size/200`);
    if (menu.layoutPositioning !== "ABSOLUTE" || menu.x !== 0 || menu.y !== 48) problems.push(`${at}: its Menu isn't absolute at (0, 48)`);
    if (boolProp(menu, "Show accent")) problems.push(`${at}: its Menu shows the accent`);
    const items = menu.findOne((n) => n.name === "Items") as FrameNode | null;
    if (!items || childNames(items) !== "Item 1,Item 2,Item 3,Item 4") {
      problems.push(`${at}: its Menu's Items don't hold Item 1 to Item 4`);
      continue;
    }
    for (const [i, item] of (items.children as FrameNode[]).entries()) {
      const label = item.findChild((n) => n.type === "TEXT" && n.name === "Label") as TextNode | null;
      const style = p.State === "hover" && i === 1 ? "Body-link" : "Body";
      if (boundId(item, "height") !== size(k, "size/32").id) problems.push(`${at}: Item ${i + 1} isn't size/32 tall`);
      if (!label || !label.characters || label.textStyleId !== k.styles.get(style)?.id) problems.push(`${at}: Item ${i + 1}'s label isn't words in ${style}`);
      if (filled(item)) problems.push(`${at}: Item ${i + 1} has a fill; a pointed link is underlined, not tinted`);
      if (hasRing(item) !== (p.State === "focus" && i === 0)) problems.push(`${at}: Item ${i + 1}'s focus ring doesn't follow State`);
    }
  }
  return problems;
}

/** Row 31, in instances: every Top item instance's line by its props; one current, one closed, one open. */
function topItemInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Navigation/Top item"]) {
    if (props.Current === "true") seen.add("current");
    seen.add(props.Expanded === "true" ? "open" : "closed");
    const line = instance.findChild((n) => n.name === "Line");
    const ink = topLineShown(props) ? color(k, "text/primary").id : undefined;
    if (!line || (ink ? paintVar((line as FrameNode).fills) !== ink : filled(line))) problems.push(`Navigation/Top item: ${where}: its line ${ink ? "isn't text/primary" : "has a fill"}`);
    if (boolProp(instance, "Show chevron") === false && props.Expanded !== "true") {
      const chevron = instance.findOne((n) => n.name === "Chevron" && n.parent?.name === "Content");
      if (chevron && chevron.visible) problems.push(`Navigation/Top item: ${where}: Show chevron is off but its chevron shows`);
      else seen.add("plain link");
    }
  }
  for (const what of ["current", "closed", "open", "plain link"]) if (!seen.has(what)) problems.push(`Navigation/Top item: no ${what} instance on any page to read`);
  return problems;
}

/** The header's global features' icons, in order (written here, not read from definitions/words.ts). */
const HEADER_ICON_ORDER = ["search", "help", "messages", "documents", "profile", "sign-out"];

/** Row 32: the App header's parts, surface, shadow, identity, features and top items. */
async function appHeaderProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const at = set.name;
    if (childNames(variant) !== "Row 1,Rule,Row 2") problems.push(`${at}: its parts aren't Row 1, Rule, Row 2`);
    if (Math.abs(variant.width - 1375) > 0.05) problems.push(`${at}: it isn't 1375 wide`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id || stroked(variant)) problems.push(`${at}: it isn't surface/raised with no stroke`);
    const effects = variant.effects;
    const e = effects[0] as (DropShadowEffect & { boundVariables?: Record<string, VariableAlias | undefined> }) | undefined;
    if (effects.length !== 1 || !e || e.type !== "DROP_SHADOW" || e.offset.x !== 0 || e.offset.y !== 0 || e.spread !== 0) {
      problems.push(`${at}: it hasn't exactly one drop shadow with no offset or spread`);
    } else if (e.boundVariables?.color?.id !== color(k, "shadow/header").id || e.boundVariables?.radius?.id !== size(k, "elevation/header-blur").id) {
      problems.push(`${at}: its shadow's color and blur aren't bound to shadow/header and elevation/header-blur`);
    }
    if (childNames(layerAt(variant, ["Row 1"])) !== "Identity,Features") problems.push(`${at}: Row 1 doesn't hold Identity, Features`);
    if (childNames(layerAt(variant, ["Row 1", "Identity"])) !== "Mark,Divider,Name") problems.push(`${at}: Identity doesn't hold Mark, Divider, Name`);
    const mark = layerAt(variant, ["Row 1", "Identity", "Mark"]);
    if (!mark || paintVar((mark as FrameNode).fills) !== color(k, "accent/default").id) problems.push(`${at}: the mark isn't accent/default`);
    textAt(variant, ["Row 1", "Identity", "Mark", "Letter"], "Letter", "text/on-solid", at, problems);
    const divider = layerAt(variant, ["Row 1", "Identity", "Divider"]);
    if (!divider || paintVar((divider as FrameNode).fills) !== color(k, "border/default").id) problems.push(`${at}: the divider isn't border/default`);
    textAt(variant, ["Row 1", "Identity", "Name"], "Product name", "text/muted", at, problems);
    const features = layerAt(variant, ["Row 1", "Features"]);
    if (refOf(features, "visible") !== "Show features") problems.push(`${at}: Features isn't shown by Show features`);
    if (childNames(features) !== [1, 2, 3, 4, 5, 6].map((n) => `Feature ${n}`).join(",")) problems.push(`${at}: Features doesn't hold Feature 1 to Feature 6`);
    for (const [i, icon] of HEADER_ICON_ORDER.entries()) {
      const f = await nestedAt(variant, ["Row 1", "Features", `Feature ${i + 1}`], "Navigation/Header link", at, problems);
      if (!f) continue;
      if (!f.instance.isExposedInstance) problems.push(`${at}: Feature ${i + 1} isn't exposed`);
      if (f.props.Icon !== icon || f.props.State !== "default") problems.push(`${at}: Feature ${i + 1} isn't ${icon} at rest`);
    }
    const rule = layerAt(variant, ["Rule"]);
    if (!rule || paintVar((rule as FrameNode).fills) !== color(k, "border/subtle").id) problems.push(`${at}: the rule isn't border/subtle`);
    if (refOf(rule, "visible") !== "Show top items" || refOf(layerAt(variant, ["Row 2"]), "visible") !== "Show top items") problems.push(`${at}: the rule and Row 2 aren't shown by Show top items`);
    if (childNames(layerAt(variant, ["Row 2"])) !== [1, 2, 3, 4, 5, 6].map((n) => `Item ${n}`).join(",")) problems.push(`${at}: Row 2 doesn't hold Item 1 to Item 6`);
    for (let n = 1; n <= 6; n++) {
      const item = await nestedAt(variant, ["Row 2", `Item ${n}`], "Navigation/Top item", at, problems);
      if (!item) continue;
      if (!item.instance.isExposedInstance) problems.push(`${at}: Item ${n} isn't exposed`);
      if (item.props.Current !== (n === 1 ? "true" : "false") || item.props.Expanded !== "false") problems.push(`${at}: Item ${n} isn't closed${n === 1 ? " and current" : " and not current"}`);
      if (n >= 5 && refOf(item.instance, "visible") !== `Show item ${n}`) problems.push(`${at}: Item ${n} isn't shown by Show item ${n}`);
      if (n === 6 && item.instance.visible) problems.push(`${at}: Item 6 shows in the main; its default is off`);
    }
  }
  return problems;
}

/** A Section tab's line: accent/default when selected, text/primary under the pointer (written here). */
const tabLineInk = (p: Record<string, string>) => (p.Selected === "true" ? "accent/default" : p.State === "hover" ? "text/primary" : undefined);

/** Row 33, in the set: each Section tab variant's parts, label, line and focus ring. */
function sectionTabProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const want = p.State === "focus" ? "Content,Line,Focus ring" : "Content,Line";
    if (childNames(variant) !== want) problems.push(`${at}: its parts aren't ${want.split(",").join(", ")}`);
    if (filled(variant)) problems.push(`${at}: it has a fill`);
    textAt(variant, ["Content", "Label"], "Label", "text/primary", at, problems);
    const ink = tabLineInk(p);
    const line = layerAt(variant, ["Line"]);
    if (!line || (ink ? paintVar((line as FrameNode).fills) !== color(k, ink).id : filled(line))) problems.push(`${at}: its line ${ink ? `isn't ${ink}` : "has a fill"}`);
  }
  return problems;
}

/** Row 33, in instances: every Section tab instance's line by its props; one selected, one not. */
function sectionTabInstanceProblems(): string[] {
  const k = theKit();
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { where, instance, props } of PLACED["Navigation/Section tab"]) {
    seen.add(props.Selected === "true" ? "selected" : "unselected");
    const ink = tabLineInk(props);
    const line = instance.findChild((n) => n.name === "Line");
    if (!line || (ink ? paintVar((line as FrameNode).fills) !== color(k, ink).id : filled(line))) problems.push(`Navigation/Section tab: ${where}: its line ${ink ? `isn't ${ink}` : "has a fill"}`);
  }
  for (const what of ["selected", "unselected"]) if (!seen.has(what)) problems.push(`Navigation/Section tab: no ${what} instance on any page to read`);
  return problems;
}

/** Row 34: the Section tabs' parts, surface, tabs and rule. */
async function sectionTabsProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const at = set.name;
    if (childNames(variant) !== "Tabs,Rule") problems.push(`${at}: its parts aren't Tabs, Rule`);
    if (Math.abs(variant.width - 1375) > 0.05) problems.push(`${at}: it isn't 1375 wide`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: it isn't surface/raised`);
    if (childNames(layerAt(variant, ["Tabs"])) !== [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Tab ${n}`).join(",")) problems.push(`${at}: Tabs doesn't hold Tab 1 to Tab 8`);
    for (let n = 1; n <= 8; n++) {
      const tab = await nestedAt(variant, ["Tabs", `Tab ${n}`], "Navigation/Section tab", at, problems);
      if (!tab) continue;
      if (!tab.instance.isExposedInstance) problems.push(`${at}: Tab ${n} isn't exposed`);
      if (tab.props.Selected !== (n === 1 ? "true" : "false")) problems.push(`${at}: Tab ${n} is${n === 1 ? "n't" : ""} selected`);
      if (n >= 3) {
        if (refOf(tab.instance, "visible") !== `Show tab ${n}`) problems.push(`${at}: Tab ${n} isn't shown by Show tab ${n}`);
        if (tab.instance.visible) problems.push(`${at}: Tab ${n} shows in the main; its default is off`);
      }
    }
    const rule = layerAt(variant, ["Rule"]);
    if (!rule || paintVar((rule as FrameNode).fills) !== color(k, "border/default").id) problems.push(`${at}: the rule isn't border/default`);
  }
  return problems;
}

// ---------------------------------------------------------------- 35. Value row

/** The layers each Kind adds after its Texts (written here, not read from the spec). */
const VALUE_ROW_END: Record<string, string[]> = { line: [], plain: [], change: ["Action"], open: ["Chevron"] };
const VALUE_ROW_PRESSED = ["change", "open"];

/** Row 35, in the set: see the header. */
async function valueRowProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const end = VALUE_ROW_END[p.Kind];
    if (!end) {
      problems.push(`${at}: no rule for Kind ${p.Kind}`);
      continue;
    }
    const pressed = VALUE_ROW_PRESSED.indexOf(p.Kind) >= 0;
    const want = ["Texts", ...end, ...(pressed && p.State === "focus" ? ["Focus ring"] : [])].join(",");
    if (childNames(variant) !== want) problems.push(`${at}: it holds ${childNames(variant) || "nothing"}, not ${want}`);
    if (variant.layoutMode !== "HORIZONTAL" || variant.counterAxisAlignItems !== "CENTER") problems.push(`${at}: its parts aren't side by side, centered`);
    const hovered = pressed && p.State === "hover";
    if (hovered ? paintVar(variant.fills) !== color(k, "surface/hover").id : filled(variant)) problems.push(`${at}: its fill isn't ${hovered ? "surface/hover" : "none"}`);
    const rule = ruleProblem(variant, p.Kind === "line" ? null : "border/subtle", "bottom");
    if (rule) problems.push(`${at}: ${rule}`);

    const block = layerAt(variant, ["Texts"]) as FrameNode | null;
    if (!block || block.layoutSizingHorizontal !== "FILL" || childNames(block) !== "Name,Value") problems.push(`${at}: Texts doesn't fill the rest, holding Name and Value`);
    else if (block.layoutMode !== "HORIZONTAL" || block.counterAxisAlignItems !== "MIN") problems.push(`${at}: Name and Value aren't side by side from the same top, so the value isn't level with the label's first line`);
    const name = layerAt(variant, ["Texts", "Name"]) as FrameNode | null;
    if (!name || name.layoutSizingHorizontal !== "FILL" || childNames(name) !== "Label,Strong label,Sub label") problems.push(`${at}: Name doesn't fill the rest, holding Label, Strong label and Sub label`);
    const texts: [string[], string, string, string, boolean][] = [
      [["Texts", "Name", "Label"], "Label", "text/muted-on-tint", "Show label", true],
      [["Texts", "Name", "Strong label"], "Label", "text/primary", "Strong label", false],
      [["Texts", "Name", "Sub label"], "Sub label", "text/muted-on-tint", "Show sub label", false],
      [["Texts", "Value", "Sub value"], "Sub value", "text/muted-on-tint", "Show sub value", false],
    ];
    for (const [path, prop, ink, shownBy, shown] of texts) {
      const t = textAt(variant, path, prop, ink, at, problems);
      if (!t) continue;
      if (refOf(t, "visible") !== shownBy || t.visible !== shown) problems.push(`${at}: ${t.name} isn't ${shown ? "shown" : "hidden"} in the main and shown by ${shownBy}`);
      if (t.textTruncation === "ENDING" || t.maxLines !== null) problems.push(`${at}: ${t.name} is shortened`);
      if (path[1] === "Name" && (t.layoutSizingHorizontal !== "FILL" || t.textAutoResize !== "HEIGHT")) problems.push(`${at}: ${t.name} doesn't take the lines it needs`);
    }
    if (p.Kind === "change") textAt(variant, ["Action"], "Action", "text/link", at, problems);
    if (p.Kind === "open") {
      const chevron = layerAt(variant, ["Chevron"]);
      if (!drawsGlyph(chevron, "chevron") || glyphInk(chevron) !== color(k, "text/muted-on-tint").id || Math.abs(((chevron as FrameNode | null)?.rotation ?? 0) - 90) > 0.05) {
        problems.push(`${at}: its chevron isn't the chevron glyph in text/muted-on-tint, turned a quarter`);
      }
    }

    if (refOf(layerAt(variant, ["Texts", "Value"]), "visible") !== "Show value") problems.push(`${at}: the value isn't shown by Show value`);
    const figure = await nestedAt(variant, ["Texts", "Value", "Figure"], "Data/Figure", at, problems);
    if (!figure) continue;
    if (!figure.instance.isExposedInstance) problems.push(`${at}: its Figure isn't exposed (its value couldn't be set on the row)`);
    const size = p.Kind === "line" ? "medium" : "large";
    if (figure.props.Size !== size || figure.props.Direction !== "none") problems.push(`${at}: its Figure isn't ${size}, with no direction`);
  }
  return problems;
}

/** Row 35, in instances: each Value row shows one of its two labels; every kind is on a page. */
function valueRowInstanceProblems(): string[] {
  const problems: string[] = [];
  const kinds = new Set<string>();
  for (const { where, instance, props } of PLACED["Data/Value row"]) {
    kinds.add(props.Kind);
    if (boolProp(instance, "Show label") === boolProp(instance, "Strong label")) {
      problems.push(`Data/Value row: ${where}: it shows ${boolProp(instance, "Show label") ? "both its labels" : "no label"}; Show label and Strong label show one or the other`);
    }
  }
  for (const kind of Object.keys(VALUE_ROW_END)) if (!kinds.has(kind)) problems.push(`Data/Value row: no ${kind} instance on any page to read`);
  return problems;
}

// ---------------------------------------------------------------- 36. Disclosure

/** Row 36, in the set: see the header. */
async function disclosureProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  const slotProps = set.type === "COMPONENT_SET" ? Object.entries(set.componentPropertyDefinitions).filter(([key, d]) => d.type === "SLOT" && key.split("#")[0] === "Content") : [];
  if (slotProps.length !== 1) problems.push(`${set.name}: ${slotProps.length} Content slot properties, not 1`);
  for (const variant of variantsOf(set)) {
    const p = propsOf(variant);
    const at = `${set.name} / ${variant.name}`;
    const open = p.Expanded === "true";
    const want = open ? "Row,Content" : "Row";
    if (childNames(variant) !== want) problems.push(`${at}: it holds ${childNames(variant) || "nothing"}, not ${want}`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    const edge = ruleProblem(variant, "border/default", "top,right,bottom,left");
    if (edge) problems.push(`${at}: ${edge}`);
    if (RADII.some((f) => boundId(variant, f) !== space(k, "radius/md").id) || !variant.clipsContent) problems.push(`${at}: its corners aren't radius/md, clipping`);

    const row = layerAt(variant, ["Row"]) as FrameNode | null;
    const parts = p.State === "focus" ? "Words,Chevron,Focus ring" : "Words,Chevron";
    if (!row || row.layoutMode !== "HORIZONTAL" || row.counterAxisAlignItems !== "CENTER" || childNames(row) !== parts) problems.push(`${at}: its row doesn't hold ${parts}, side by side and centered`);
    const hovered = p.State === "hover";
    if (row && (hovered ? paintVar(row.fills) !== color(k, "surface/hover").id : filled(row))) problems.push(`${at}: its row's fill isn't ${hovered ? "surface/hover" : "none"}`);
    const words = layerAt(variant, ["Row", "Words"]) as FrameNode | null;
    if (!words || words.layoutSizingHorizontal !== "FILL" || childNames(words) !== "Title,Summary") problems.push(`${at}: Words doesn't fill the rest, holding Title and Summary`);
    for (const [name, ink] of [["Title", "text/primary"], ["Summary", "text/muted-on-tint"]]) {
      const t = textAt(variant, ["Row", "Words", name], name, ink, at, problems);
      if (t && (t.layoutSizingHorizontal !== "FILL" || t.textAutoResize !== "HEIGHT" || t.textTruncation === "ENDING")) problems.push(`${at}: ${name} doesn't fill the row and wrap`);
      if (t && refOf(t, "visible") !== (name === "Summary" ? "Show summary" : undefined)) problems.push(`${at}: ${name} isn't ${name === "Summary" ? "shown by Show summary" : "always shown"}`);
    }
    const chevron = layerAt(variant, ["Row", "Chevron"]) as FrameNode | null;
    if (!drawsGlyph(chevron, "chevron") || glyphInk(chevron) !== color(k, "text/primary").id) problems.push(`${at}: its chevron isn't the chevron glyph in text/primary`);
    if (Math.abs(Math.abs(chevron?.rotation ?? 0) - (open ? 180 : 0)) > 0.05) problems.push(`${at}: its chevron isn't turned ${open ? "over" : "down"}`);

    if (!open) continue;
    const slot = layerAt(variant, ["Content"]) as FrameNode | null;
    if (!slot || (slot as SceneNode).type !== "SLOT") {
      problems.push(`${at}: "Content" isn't a slot`);
      continue;
    }
    if ((slot as unknown as { componentPropertyReferences: { slotContentId?: string } | null }).componentPropertyReferences?.slotContentId !== slotProps[0]?.[0]) {
      problems.push(`${at}: its slot doesn't reference the set's Content property`);
    }
    const line = ruleProblem(slot, "border/subtle", "top");
    if (line) problems.push(`${at}: its content: ${line}`);
    if (slot.paddingTop || slot.paddingRight || slot.paddingBottom || slot.paddingLeft) problems.push(`${at}: its slot has padding; what it holds brings its own`);
  }
  return problems;
}

/** Row 36, in instances: one closed and one open are on a page. */
function disclosureInstanceProblems(): string[] {
  return ["false", "true"]
    .filter((expanded) => !PLACED["Data/Disclosure"].some((r) => r.props.Expanded === expanded))
    .map((expanded) => `Data/Disclosure: no instance with Expanded ${expanded} on any page to read`);
}

// ---------------------------------------------------------------- 37. Screen header

/** Each Kind's parts, left to right (written here, not read from the spec). */
const SCREEN_HEADER_PARTS: Record<string, string> = { main: "Mark,Words,Messages", detail: "Back,Words" };

/** A text that takes the lines it needs: it fills its frame's width, wraps, and isn't shortened. */
const wraps = (t: TextNode) => t.layoutSizingHorizontal === "FILL" && t.textAutoResize === "HEIGHT" && t.textTruncation !== "ENDING" && t.maxLines === null;

/** Row 37: see the header. */
function screenHeaderProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  const white = color(k, "text/on-solid").id;
  for (const variant of variantsOf(set)) {
    const kind = propsOf(variant).Kind;
    const at = `${set.name} / ${variant.name}`;
    const parts = SCREEN_HEADER_PARTS[kind];
    if (!parts) {
      problems.push(`${at}: no rule for Kind ${kind}`);
      continue;
    }
    const main = kind === "main";
    if (childNames(variant) !== parts) problems.push(`${at}: it holds ${childNames(variant) || "nothing"}, not ${parts}`);
    if (variant.layoutMode !== "HORIZONTAL" || variant.counterAxisAlignItems !== "CENTER") problems.push(`${at}: its parts aren't side by side, centered`);
    if (paintVar(variant.fills) !== color(k, "accent/default").id) problems.push(`${at}: its fill isn't accent/default`);
    const words = layerAt(variant, ["Words"]) as FrameNode | null;
    const held = main ? "Title" : "Title,Subtitle";
    if (!words || words.layoutSizingHorizontal !== "FILL" || childNames(words) !== held) problems.push(`${at}: Words doesn't fill the rest, holding ${held}`);
    for (const name of held.split(",")) {
      const t = textAt(variant, ["Words", name], name, "text/on-solid", at, problems);
      if (t && !wraps(t)) problems.push(`${at}: ${name} doesn't take the lines it needs`);
      if (t && refOf(t, "visible") !== (name === "Subtitle" ? "Show subtitle" : undefined)) problems.push(`${at}: ${name} isn't ${name === "Subtitle" ? "shown by Show subtitle" : "always shown"}`);
    }
    const button = layerAt(variant, [main ? "Messages" : "Back"]);
    const icon = layerAt(variant, [main ? "Messages" : "Back", "Icon"]) as FrameNode | null;
    if (filled(button)) problems.push(`${at}: its button has a fill`);
    if (glyphInk(icon) !== white) problems.push(`${at}: its button's icon isn't text/on-solid`);
    if (!main) {
      if (!drawsGlyph(icon, "chevron") || Math.abs((icon?.rotation ?? 0) + 90) > 0.05) problems.push(`${at}: Back isn't the chevron glyph, turned to point left`);
      continue;
    }
    if (!icon || icon.getPluginData("svg").indexOf(HEADER_ICONS.messages) < 0) problems.push(`${at}: Messages isn't the messages icon`);
    if (refOf(button, "visible") !== "Show messages") problems.push(`${at}: Messages isn't shown by Show messages`);
    const mark = layerAt(variant, ["Mark"]) as FrameNode | null;
    const line = mark ? ruleProblem(mark, "text/on-solid", "top,right,bottom,left") : "there is none";
    if (line) problems.push(`${at}: its mark: ${line}`);
    if (mark && Math.abs(mark.width - mark.height) > 0.05) problems.push(`${at}: its mark isn't a square (${mark.width} by ${mark.height})`);
    textAt(variant, ["Mark", "Letter"], "Letter", "text/on-solid", at, problems);
    const count = layerAt(variant, ["Messages", "Count"]) as FrameNode | null;
    if (!count || paintVar(count.fills) !== white || RADII.some((f) => boundId(count, f) !== space(k, "radius/pill").id)) problems.push(`${at}: its count isn't a text/on-solid pill`);
    if (!count || count.layoutPositioning !== "ABSOLUTE" || count.x !== 28 || count.y !== 4) problems.push(`${at}: its count isn't over the icon's corner (absolute at 28, 4)`);
    if (count && icon && (Math.round(icon.x + icon.width - count.x) > 8 || Math.round(count.y + count.height - icon.y) > 8)) problems.push(`${at}: its count covers more of the envelope than its corner`);
    if (refOf(count, "visible") !== "Show message count") problems.push(`${at}: its count isn't shown by Show message count`);
    textAt(variant, ["Messages", "Count", "Number"], "Message count", "accent/default", at, problems);
  }
  return problems;
}

// ---------------------------------------------------------------- 38. Bottom navigation

/** The places' icons, in order, and which Current value makes each current (written here, not read from the spec). */
const NAV_ICONS = ["portfolio", "transact", "resources", "profile", "help"] as const;
const NAV_CURRENT = ["first", "second", "third", "fourth", "fifth"];

/** Row 38: see the header. */
function bottomNavigationProblems(set: ComponentNode | ComponentSetNode): string[] {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const at = `${set.name} / ${variant.name}`;
    const current = NAV_CURRENT.indexOf(propsOf(variant).Current);
    if (current < 0) problems.push(`${at}: no rule for Current ${propsOf(variant).Current}`);
    if (childNames(variant) !== "Item 1,Item 2,Item 3,Item 4,Item 5") problems.push(`${at}: it doesn't hold Item 1 to Item 5`);
    if (variant.layoutMode !== "HORIZONTAL") problems.push(`${at}: its items aren't side by side`);
    if (paintVar(variant.fills) !== color(k, "surface/raised").id) problems.push(`${at}: its fill isn't surface/raised`);
    const line = ruleProblem(variant, "border/default", "top");
    if (line) problems.push(`${at}: ${line}`);
    NAV_ICONS.forEach((icon, i) => {
      const name = `Item ${i + 1}`;
      const item = layerAt(variant, [name]) as FrameNode | null;
      if (!item || item.layoutSizingHorizontal !== "FILL" || childNames(item) !== "Bar,Content") {
        problems.push(`${at}: ${name} doesn't fill an equal part, holding Bar and Content`);
        return;
      }
      const shownBy = i < 3 ? undefined : `Show item ${i + 1}`;
      if (refOf(item, "visible") !== shownBy || item.visible !== i < 4) problems.push(`${at}: ${name} isn't ${shownBy ? `shown by ${shownBy}, ${i < 4 ? "on" : "off"} in the main` : "always shown"}`);
      const ink = i === current ? "accent/default" : "text/muted-on-tint";
      const bar = layerAt(item, ["Bar"]) as FrameNode | null;
      if (i === current ? paintVar(bar?.fills) !== color(k, ink).id : filled(bar)) problems.push(`${at}: ${name}'s bar ${i === current ? "isn't accent/default" : "has a fill; only the current one's does"}`);
      const mark = layerAt(item, ["Content", "Icon"]) as FrameNode | null;
      if (!mark || mark.getPluginData("svg").indexOf(HEADER_ICONS[icon]) < 0 || glyphInk(mark) !== color(k, ink).id) problems.push(`${at}: ${name}'s icon isn't the ${icon} icon in ${ink}`);
      const words = layerAt(item, ["Content", "Words"]);
      if (!words || words.type !== "TEXT" || paintVar(words.fills) !== color(k, ink).id || !wraps(words)) problems.push(`${at}: ${name}'s words aren't ${ink}, on the lines they need`);
    });
  }
  return problems;
}

// ---------------------------------------------------------------- 39. Account card

/** Row 39: see the header. */
async function accountCardProblems(set: ComponentNode | ComponentSetNode): Promise<string[]> {
  const k = theKit();
  const problems: string[] = [];
  for (const variant of variantsOf(set)) {
    const state = propsOf(variant).State;
    const at = `${set.name} / ${variant.name}`;
    const want = state === "focus" ? "Texts,Chevron,Focus ring" : "Texts,Chevron";
    if (childNames(variant) !== want) problems.push(`${at}: it holds ${childNames(variant) || "nothing"}, not ${want}`);
    if (variant.layoutMode !== "HORIZONTAL" || variant.counterAxisAlignItems !== "CENTER") problems.push(`${at}: its parts aren't side by side, centered`);
    const fill = state === "hover" ? "surface/hover" : "surface/raised";
    if (paintVar(variant.fills) !== color(k, fill).id) problems.push(`${at}: its fill isn't ${fill}`);
    const edge = ruleProblem(variant, "border/default", "top,right,bottom,left");
    if (edge) problems.push(`${at}: ${edge}`);
    if (RADII.some((f) => boundId(variant, f) !== space(k, "radius/md").id)) problems.push(`${at}: its corners aren't radius/md`);
    const frames: [string[], string][] = [[["Texts"], "Words,Badge"], [["Texts", "Words"], "Line,Details"], [["Texts", "Words", "Line"], "Name,Balance"], [["Texts", "Words", "Details"], "Number,Allocation"]];
    for (const [path, held] of frames) {
      const frame = layerAt(variant, path) as FrameNode | null;
      if (!frame || frame.layoutSizingHorizontal !== "FILL" || childNames(frame) !== held) problems.push(`${at}: ${path[path.length - 1]} doesn't fill the rest, holding ${held}`);
    }
    const line = layerAt(variant, ["Texts", "Words", "Line"]) as FrameNode | null;
    if (line && (line.layoutMode !== "HORIZONTAL" || line.counterAxisAlignItems !== "MIN")) problems.push(`${at}: the name and the balance aren't side by side from the same top, so the balance isn't level with the name's first line`);
    const texts: [string[], string, string, boolean][] = [
      [["Texts", "Words", "Line", "Name"], "Account name", "text/primary", true],
      [["Texts", "Words", "Line", "Balance"], "Balance", "text/primary", false],
      [["Texts", "Words", "Details", "Number"], "Account number", "text/muted-on-tint", false],
      [["Texts", "Words", "Details", "Allocation"], "Allocation", "text/muted-on-tint", true],
    ];
    for (const [path, prop, ink, wrapping] of texts) {
      const t = textAt(variant, path, prop, ink, at, problems);
      if (t && (wrapping ? !wraps(t) : t.textTruncation === "ENDING")) problems.push(`${at}: ${t.name} ${wrapping ? "doesn't take the lines it needs" : "is shortened"}`);
    }
    const badge = await nestedAt(variant, ["Texts", "Badge"], "Data/Badge", at, problems);
    if (badge) {
      if (!badge.instance.isExposedInstance) problems.push(`${at}: its Badge isn't exposed`);
      if (refOf(badge.instance, "visible") !== "Show badge" || badge.instance.visible) problems.push(`${at}: its Badge isn't hidden in the main and shown by Show badge`);
      if (badge.props.Tone !== "warning" || badge.props.Icon !== "clock") problems.push(`${at}: its Badge isn't a warning with the clock`);
    }
    const chevron = layerAt(variant, ["Chevron"]) as FrameNode | null;
    if (!drawsGlyph(chevron, "chevron") || glyphInk(chevron) !== color(k, "text/muted-on-tint").id || Math.abs((chevron?.rotation ?? 0) - 90) > 0.05) {
      problems.push(`${at}: its chevron isn't the chevron glyph in text/muted-on-tint, turned a quarter`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- The rows

const rows = (component: string): ComponentCheck[] => [
  ...(TEXT_STYLES[component] ? [{ component, problems: textStyleProblems }] : []),
  { component, problems: unboundProblems },
  { component, problems: sizeProblems },
];

export const LIBRARY_CHECKS: LibraryChecks = {
  linkText: [],
  components: [
    { component: "Controls/Button", problems: linkProblems },
    { component: "Controls/Button", problems: buttonStrokeProblems },
    ...rows("Controls/Button"),
    ...rows("Controls/Checkbox"),
    ...rows("Controls/Link"),
    { component: "Controls/Link", problems: linkStrokeProblems },
    ...rows("Controls/Radio"),
    { component: "Controls/Radio", problems: radioProblems },
    ...rows("Controls/Segmented control"),
    { component: "Controls/Segmented control", problems: segmentedGlyphProblems },
    { component: "Controls/Segmented control", problems: segmentedProblems },
    ...rows("Controls/Kebab menu"),
    { component: "Controls/Kebab menu", problems: kebabGlyphProblems },
    { component: "Controls/Kebab menu", problems: kebabProblems },
    ...rows("Input/Text field"),
    ...rows("Input/Amount input"),
    ...rows("Data/Badge"),
    { component: "Data/Badge", problems: badgeGlyphProblems },
    { component: "Data/Badge", problems: badgeProblems },
    ...rows("Data/Figure"),
    { component: "Data/Figure", problems: figureProblems },
    ...rows("Data/Value row"),
    { component: "Data/Value row", problems: valueRowProblems },
    { component: "Data/Value row", problems: valueRowInstanceProblems },
    ...rows("Data/Disclosure"),
    { component: "Data/Disclosure", problems: disclosureProblems },
    { component: "Data/Disclosure", problems: disclosureInstanceProblems },
    ...rows("Data/Lot detail header"),
    ...rows("Data/Lot detail row"),
    { component: "Data/Lot detail row", problems: (set) => shownByProblems(set, SHARES_TO_SELL) },
    ...rows("Data/Lot details table"),
    ...rows("Data/Lot detail totals"),
    { component: "Data/Lot detail totals", problems: totalsProblems },
    ...rows("Data/Details row"),
    ...rows("Data/Fund row"),
    { component: "Data/Fund row", problems: (set) => shownByProblems(set, SELL_AMOUNT_ACTIVE, (p) => p.Mode === "active") },
    { component: "Data/Fund row", problems: fundRowFigureProblems },
    { component: "Data/Fund row", problems: fundRowSymbolProblems },
    ...rows("Data/Fund table header"),
    { component: "Data/Fund table header", problems: headerProblems },
    ...rows("Data/Summary banner"),
    { component: "Data/Summary banner", problems: bannerProblems },
    ...rows("Data/Allocation stacked bar"),
    { component: "Data/Allocation stacked bar", problems: barProblems },
    ...rows("Data/Expandable detail"),
    { component: "Data/Expandable detail", problems: detailGlyphProblems },
    { component: "Data/Expandable detail", problems: detailProblems },
    ...rows("Data/Scenario card"),
    { component: "Data/Scenario card", problems: scenarioCardProblems },
    ...rows("Data/Processing timeline"),
    { component: "Data/Processing timeline", problems: timelineProblems },
    { component: "Data/Processing timeline", problems: timelineInstanceProblems },
    ...rows("Data/Summary card"),
    { component: "Data/Summary card", problems: summaryCardProblems },
    { component: "Data/Summary card", problems: summaryCardInstanceProblems },
    ...rows("Data/Order fund row"),
    { component: "Data/Order fund row", problems: orderRowProblems },
    { component: "Data/Order fund row", problems: orderRowInstanceProblems },
    ...rows("Data/Order entry"),
    { component: "Data/Order entry", problems: orderEntryProblems },
    { component: "Data/Order entry", problems: orderEntryInstanceProblems },
    ...rows("Data/Account group"),
    { component: "Data/Account group", problems: accountGroupProblems },
    { component: "Data/Account group", problems: accountGroupInstanceProblems },
    ...rows("Data/Account card"),
    { component: "Data/Account card", problems: accountCardProblems },
    ...rows("Feedback/Notice"),
    { component: "Feedback/Notice", problems: noticeProblems },
    { component: "Feedback/Notice", problems: noticeInstanceProblems },
    ...rows("Feedback/Coach mark"),
    { component: "Feedback/Coach mark", problems: coachMarkProblems },
    ...rows("Overlay/Popover"),
    { component: "Overlay/Popover", problems: popoverProblems },
    ...rows("Overlay/Dialog"),
    { component: "Overlay/Dialog", problems: dialogProblems },
    { component: "Overlay/Dialog", problems: dialogInstanceProblems },
    ...rows("Navigation/Page title"),
    { component: "Navigation/Page title", problems: pageTitleProblems },
    ...rows("Navigation/Header link"),
    { component: "Navigation/Header link", problems: headerLinkProblems },
    ...rows("Navigation/Top item"),
    { component: "Navigation/Top item", problems: topItemProblems },
    { component: "Navigation/Top item", problems: topItemInstanceProblems },
    ...rows("Navigation/App header"),
    { component: "Navigation/App header", problems: appHeaderProblems },
    ...rows("Navigation/Section tab"),
    { component: "Navigation/Section tab", problems: sectionTabProblems },
    { component: "Navigation/Section tab", problems: sectionTabInstanceProblems },
    ...rows("Navigation/Section tabs"),
    { component: "Navigation/Section tabs", problems: sectionTabsProblems },
    ...rows("Navigation/Screen header"),
    { component: "Navigation/Screen header", problems: screenHeaderProblems },
    ...rows("Navigation/Bottom navigation"),
    { component: "Navigation/Bottom navigation", problems: bottomNavigationProblems },
  ],
  linkPages: [],
};
