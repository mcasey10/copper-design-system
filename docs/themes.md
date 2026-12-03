# Copper's themes

Copper has two light themes. Each is a mode of the Color collection: a frame in Figma switches theme by
mode, and a page by the attribute on its root element (`data-theme="patina"` or
`data-theme="reference"`). A theme changes colors
only: the text styles, spacing, radius, sizes and strokes are the same in both. Patina is the default.

## Patina

**What it's for.** Patina gives Copper a look of its own: aged copper's verdigris and warm stone, with fills dark enough for white labels.

Patina, the default, is Copper's own theme, designed with Claude under my direction.

### Colors

Every value is an alias to a primitive. Reference's value is beside it for comparison.

| Role | Patina | Alias | Reference | Alias |
|---|---|---|---|---|
| `surface/page` | #FAF8F4 | `stone/50` | #FFFFFF | `neutral/0` |
| `surface/raised` | #FFFFFF | `neutral/0` | #FFFFFF | `neutral/0` |
| `surface/subtle` | #EFECE6 | `stone/125` | #F8F8F8 | `neutral/50` |
| `surface/muted` | #F7F5F1 | `stone/75` | #FAFAFA | `neutral/25` |
| `surface/inset` | #F4F2ED | `stone/100` | #F8F8F7 | `neutral/60` |
| `surface/inset-strong` | #E9E6DF | `stone/175` | #F0F0F0 | `neutral/100` |
| `surface/selected` | #E2EFEB | `verdigris/125` | #E1F5EE | `green/75` |
| `surface/hover` | #EFECE6 | `stone/125` | #F0F0F0 | `neutral/100` |
| `surface/pressed` | #DCD7CE | `stone/225` | #E0E0E0 | `neutral/200` |
| `surface/disabled` | #A29D94 | `stone/500` | #9B9B9B | `neutral/500` |
| `surface/scrim` | #1A2423 at 30% | `alpha/slate-30` | #000000 at 30% | `alpha/black-30` |
| `border/default` | #DCD7CE | `stone/225` | #E0E0E0 | `neutral/200` |
| `border/subtle` | #E6E2DA | `stone/200` | #E8E9E9 | `neutral/150` |
| `border/strong` | #3A4645 | `slate/750` | #040505 | `neutral/950` |
| `border/summary` | #B3CDD2 | `verdigris/300` | #C8D8D4 | `green/150` |
| `border/disabled` | #A29D94 | `stone/500` | #9B9B9B | `neutral/500` |
| `border/transparent` | #000000 at 0% | `alpha/black-0` | #000000 at 0% | `alpha/black-0` |
| `text/primary` | #1A2423 | `slate/875` | #040505 | `neutral/950` |
| `text/muted` | #5E6967 | `slate/650` | #717777 | `neutral/600` |
| `text/muted-on-tint` | #545F5D | `slate/675` | #636969 | `neutral/650` |
| `text/on-solid` | #FFFFFF | `neutral/0` | #FFFFFF | `neutral/0` |
| `text/on-warning` | #FFFFFF | `neutral/0` | #040505 | `neutral/950` |
| `text/link` | #1D5A87 | `petrol/700` | #1255CC | `blue/700` |
| `text/link-hover` | #123E5F | `petrol/775` | #0D3D9E | `blue/800` |
| `text/disabled` | #A29D94 | `stone/500` | #9B9B9B | `neutral/500` |
| `accent/default` | #1F5E58 | `verdigris/700` | #040505 | `neutral/950` |
| `accent/hover` | #12504A | `verdigris/750` | #232525 | `neutral/900` |
| `accent/pressed` | #0B413C | `verdigris/800` | #343737 | `neutral/850` |
| `accent/beacon` | #B0532A | `copper/625` | #007873 | `teal/700` |
| `focus/ring` | #1D5A87 | `petrol/700` | #1255CC | `blue/700` |
| `status/info-surface` | #E1EDEF | `verdigris/150` | #E8F5F0 | `green/50` |
| `status/success-border` | #7DB5A4 | `verdigris/425` | #5DCAA5 | `green/400` |
| `status/success-icon` | #2A7140 | `green/725` | #007A00 | `green/700` |
| `status/warning-surface` | #FBF2E1 | `amber/75` | #FFF8E8 | `amber/50` |
| `status/warning-accent` | #D8962A | `amber/500` | #FFAD00 | `amber/400` |
| `status/warning-icon` | #8C5A0B | `amber/850` | #A35B00 | `amber/800` |
| `status/warning-solid` | #A65400 | `amber/825` | #E07000 | `amber/600` |
| `status/critical` | #962239 | `crimson/725` | #A8132F | `crimson/700` |
| `status/neutral-surface` | #F4F2ED | `stone/100` | #F8F8F7 | `neutral/60` |
| `status/neutral-icon` | #545F5D | `slate/675` | #636969 | `neutral/650` |
| `status/neutral-solid` | #5E6967 | `slate/650` | #717777 | `neutral/600` |
| `status/info-solid` | #1D5A87 | `petrol/700` | #1255CC | `blue/700` |
| `status/success-solid` | #2A7140 | `green/725` | #007A00 | `green/700` |
| `finance/gain` | #2A7140 | `green/725` | #007A00 | `green/700` |
| `finance/loss` | #962239 | `crimson/725` | #A8132F | `crimson/700` |
| `finance/toward` | #2A7140 | `green/725` | #007A00 | `green/700` |
| `finance/away` | #962239 | `crimson/725` | #A8132F | `crimson/700` |
| `chart/equity` | #2E6E68 | `verdigris/650` | #2BBFB3 | `teal/400` |
| `chart/bonds` | #9A5634 | `copper/650` | #C8902A | `gold/500` |
| `chart/reserves` | #66706E | `slate/625` | #888888 | `neutral/550` |
| `chart/label` | #FFFFFF | `neutral/0` | #040505 | `neutral/950` |
| `chart/equity-target` | #96B6B4 | `verdigris/350` | #95DFD9 | `teal/200` |
| `chart/bonds-target` | #CCAA9A | `copper/300` | #E4C894 | `gold/250` |
| `chart/reserves-target` | #B2B8B6 | `slate/300` | #C4C4C4 | `neutral/300` |
| `chart/label-target` | #1A2423 | `slate/875` | #040505 | `neutral/950` |
| `shadow/popover` | #1A2423 at 15% | `alpha/slate-15` | #040505 at 15% | `alpha/ink-15` |
| `shadow/header` | #1A2423 at 6% | `alpha/slate-6` | #040505 at 6% | `alpha/ink-6` |

### Why

- **Surfaces are warm stone** instead of neutral greys. `surface/raised` stays white, so cards and dialogs
  still stand out from the page. Disabled fills are a warm grey.
- **Borders** use the same warm stone for frames and dividers, a grey tinted toward the verdigris for
  controls, and the warm grey when disabled.
- **Text.** The ink and the muted greys are tinted toward the verdigris. Links are petrol blue, distinct
  from the action color. `text/on-solid` stays white.
- **Accent and focus.** The action color is a dark verdigris instead of black, kept distinct from the gain
  green. The focus ring shares the links' petrol blue, so it is distinct from the action color too. The
  coach-mark beacon is copper.
- **Hover and pressed.** A primary button's verdigris darkens a step under the pointer and two steps while
  pressed. A secondary button takes warm stone tints.
- **Status.** Summary banners and success notices use a cooler verdigris-blue, so they stand apart from the stone
  surfaces. The warning badge is a deeper burnt amber, so its label can be white. The neutral, info and success
  badges take the muted slate, the link's petrol blue and the gain green, each with a white label.
- **Finance.** The gain green is softer. Loss is a wine crimson, well away from the original red
  (ΔE2000 ≥ 5); errors and destructive actions share it.
- **Chart.** The fills are deepened (verdigris, copper, slate) so their labels can be white, where
  Reference's labels are ink.
- **Shadows and the scrim** are tinted with the ink instead of black.
- **Contrast.** Every pair the roles define passes in both themes.

## Reference

**What it's for.** Reference is measured from a working prototype of an investment account app. It keeps
that app's look, so Copper's components can be compared with the screens they were measured from. Where a
measured color failed WCAG contrast, Reference uses a darker one, and where the app used more than one
value for the same thing, Reference keeps one.

### Colors

| Role | Value | What it colors |
|---|---|---|
| `surface/page` | #FFFFFF | The page |
| `surface/raised` | #FFFFFF | Cards, dialogs, popovers |
| `surface/subtle` | #F8F8F8 | Table header rows, account headers, a neutral summary card's band |
| `surface/muted` | #FAFAFA | Inactive rows |
| `surface/inset` | #F8F8F7 | Inset panels, advisory notices |
| `surface/inset-strong` | #F0F0F0 | The header row of an inset panel |
| `surface/selected` | #E1F5EE | A selected option or row, an account pill |
| `surface/hover` | #F0F0F0 | A secondary button under the pointer |
| `surface/pressed` | #E0E0E0 | A secondary button while it's pressed; an account group's chevron under the pointer |
| `surface/disabled` | #9B9B9B | A disabled primary button |
| `surface/scrim` | #000000 at 30% | Behind a dialog |
| `border/default` | #E0E0E0 | Frames, table headers, cards, dialogs; a processing timeline's rings and line (decorative) |
| `border/subtle` | #E8E9E9 | Row dividers, card borders |
| `border/strong` | #040505 | Input fields, secondary buttons, segmented controls |
| `border/summary` | #C8D8D4 | Dividers in a summary banner (decorative) |
| `border/disabled` | #9B9B9B | A disabled secondary button |
| `border/transparent` | #000000 at 0% | Primary and link buttons' borders, which keep their width but aren't drawn (decorative) |
| `text/primary` | #040505 | Body text, values, button labels |
| `text/muted` | #717777 | Labels on white only |
| `text/muted-on-tint` | #636969 | Labels on any surface |
| `text/on-solid` | #FFFFFF | Text on solid fills, except badges and chart segments |
| `text/on-warning` | #040505 | Text on a warning badge |
| `text/link` | #1255CC | Links and ghost buttons |
| `text/link-hover` | #0D3D9E | Links on hover |
| `text/disabled` | #9B9B9B | Disabled secondary controls |
| `accent/default` | #040505 | Primary buttons, the selected segment of a segmented control, the selected tab's indicator |
| `accent/hover` | #232525 | A primary button under the pointer |
| `accent/pressed` | #343737 | A primary button while it's pressed |
| `accent/beacon` | #007873 | The coach-mark beacon |
| `focus/ring` | #1255CC | The 2px focus ring |
| `status/info-surface` | #E8F5F0 | Summary banners and success notices |
| `status/success-border` | #5DCAA5 | A success notice's edge, the rule under a success summary card's band |
| `status/success-icon` | #007A00 | The success icon (a check in a ring), in a success notice or summary card |
| `status/warning-surface` | #FFF8E8 | Warning notices, a row that needs attention |
| `status/warning-accent` | #FFAD00 | The decorative bar on a warning notice, row or dialog |
| `status/warning-icon` | #A35B00 | The warning icon |
| `status/warning-solid` | #E07000 | Warning badges |
| `status/critical` | #A8132F | Errors and destructive actions |
| `status/neutral-surface` | #F8F8F7 | Neutral notices |
| `status/neutral-icon` | #636969 | The information icon of a neutral notice |
| `status/neutral-solid` | #717777 | Neutral badges (chosen for Copper, not measured: the muted grey) |
| `status/info-solid` | #1255CC | Info badges (chosen for Copper, not measured: the link blue) |
| `status/success-solid` | #007A00 | Success badges, a processing timeline's done marks (chosen for Copper, not measured: the gain green) |
| `finance/gain` | #007A00 | Gains, with + or an up arrow |
| `finance/loss` | #A8132F | Losses, with − or a down arrow |
| `finance/toward` | #007A00 | An impact toward the target allocation |
| `finance/away` | #A8132F | An impact away from the target allocation |
| `chart/equity` | #2BBFB3 | Equity in an allocation bar |
| `chart/bonds` | #C8902A | Bonds in an allocation bar |
| `chart/reserves` | #888888 | Reserves in an allocation bar |
| `chart/label` | #040505 | Percentage labels on the bar |
| `chart/equity-target` | #95DFD9 | Equity in the target's bar, lighter |
| `chart/bonds-target` | #E4C894 | Bonds in the target's bar, lighter |
| `chart/reserves-target` | #C4C4C4 | Reserves in the target's bar, lighter |
| `chart/label-target` | #040505 | Percentage labels on the target's bar |
| `shadow/popover` | #040505 at 15% | Popover and coach-mark shadow |
| `shadow/header` | #040505 at 6% | App header shadow |

### Why

- **Measured first.** Every value is the one the app rendered, unless a reason below changed it.
- **Muted text has two roles.** The app's grey label color passes 4.5:1 on white only, by a small margin. On
  the tinted surfaces it fell short, so labels there use a slightly darker grey (`text/muted-on-tint`).
- **Field labels are ink, an accessibility deviation.** The app showed some field labels in its muted grey,
  which fails 4.5:1 on tints, so every field label is `text/primary`.
- **The focus ring is blue and solid.** The app showed focus as a faint dark ring that measured 1.6:1 against
  white, well under the 3:1 a focus indicator needs. Reference uses a 2px ring in the link blue.
- **Teal moved off white text.** The app's bright teal failed contrast with white text and as a marker on
  white. The active toggle segment uses the ink fill with white text instead, matching the other toggle, and
  the coach-mark beacon uses a darker teal.
- **Warnings say it in words.** The amber icon failed as a graphic, so it is a darker amber, and the bright
  amber bar is decorative only: the notice's title carries the meaning.
- **Badges use ink text.** White text on the orange badge fill failed contrast and was very small. Badge text
  is ink, 11px, uppercase, with the letter spacing scaled to the new size.
- **Chart labels are ink.** White percentage labels failed on all three segment colors; ink passes on each.
- **Loss has its own crimson.** The app's loss red was also a brand color. Reference uses a different
  crimson, #A8132F, clearly distinct side by side, that passes 6.5:1 or better on every surface. Errors and
  destructive actions share it, so danger and loss stay one family, never confused with an action.
- **One of each.** The app dimmed the page behind dialogs at three different strengths; Reference keeps 30%.
  Popovers had two shadow strengths; Reference keeps 15%.
- **Disabled is a color, not an opacity.** The app faded disabled controls to 40%. Reference uses the colors
  that fade gives on white, so disabled states need no opacity token. They are exempt from contrast minimums.
- **Link hover** wasn't captured in the app; Reference uses the darker blue its documentation gives.
- **Hover and pressed were chosen for Copper, not measured.** The app's hover and pressed colors weren't captured.
  The ink can't get darker, so a primary button's fill lightens a little under the pointer and a little more
  while pressed. A secondary button turns light grey under the pointer and a darker grey while pressed.
