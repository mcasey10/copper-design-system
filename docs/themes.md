# Copper's themes

Copper has two light themes. Each is a mode of the Color collection: a frame in Figma switches theme by
mode, and a page by the attribute on its root element (`data-theme="patina"` or
`data-theme="reference"`). A theme changes colors
only: the text styles, spacing, radius, sizes and strokes are the same in both. Patina is the default.
Its section is added here when its colors are set; until then it is a copy of Reference.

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
| `surface/subtle` | #F8F8F8 | Table header rows, account headers |
| `surface/muted` | #FAFAFA | Inactive rows |
| `surface/inset` | #F8F8F7 | Inset panels, advisory notices |
| `surface/inset-strong` | #F0F0F0 | The header row of an inset panel |
| `surface/selected` | #E1F5EE | A selected option or row, an account pill |
| `surface/disabled` | #9B9B9B | A disabled primary button |
| `surface/scrim` | #000000 at 30% | Behind a dialog |
| `border/default` | #E0E0E0 | Frames, table headers, dialogs |
| `border/subtle` | #E8E9E9 | Row dividers, card borders |
| `border/strong` | #040505 | Input fields, secondary buttons, toggles |
| `border/summary` | #C8D8D4 | Dividers in a summary banner (decorative) |
| `border/disabled` | #9B9B9B | A disabled secondary button |
| `text/primary` | #040505 | Body text, values, button labels |
| `text/muted` | #717777 | Labels on white only |
| `text/muted-on-tint` | #636969 | Labels on any surface |
| `text/on-solid` | #FFFFFF | Text on every solid fill |
| `text/on-warning` | #040505 | Text on a warning badge |
| `text/link` | #1255CC | Links and ghost buttons |
| `text/link-hover` | #0D3D9E | Links on hover |
| `text/disabled` | #9B9B9B | Disabled secondary controls |
| `accent/default` | #040505 | Primary buttons, active toggle segments, the selected tab's indicator |
| `accent/beacon` | #007873 | The coach-mark beacon |
| `focus/ring` | #1255CC | The 2px focus ring |
| `status/info-surface` | #E8F5F0 | Summary and success banners |
| `status/success-border` | #5DCAA5 | A success banner's border |
| `status/success-icon` | #007A00 | The success check |
| `status/warning-surface` | #FFF8E8 | Warning notices, a row that needs attention |
| `status/warning-accent` | #FFAD00 | The decorative bar on a warning notice or row |
| `status/warning-icon` | #A35B00 | The warning icon |
| `status/warning-solid` | #E07000 | Warning badges |
| `status/critical` | #A8132F | Errors and destructive actions |
| `status/neutral-surface` | #F8F8F7 | Neutral notices |
| `finance/gain` | #007A00 | Gains, with + or an up arrow |
| `finance/loss` | #A8132F | Losses, with − or a down arrow |
| `finance/toward` | #007A00 | An impact toward the target allocation |
| `finance/away` | #A8132F | An impact away from the target allocation |
| `chart/equity` | #2BBFB3 | Equity in an allocation bar |
| `chart/bonds` | #C8902A | Bonds in an allocation bar |
| `chart/reserves` | #888888 | Reserves in an allocation bar |
| `chart/label` | #040505 | Percentage labels on the bar |
| `shadow/popover` | #040505 at 15% | Popover and coach-mark shadow |
| `shadow/header` | #040505 at 6% | App header shadow |

### Why

- **Measured first.** Every value is the one the app rendered, unless a reason below changed it.
- **Muted text has two roles.** The app's grey label color passes 4.5:1 on white only, by a small margin. On
  the tinted surfaces it fell short, so labels there use a slightly darker grey (`text/muted-on-tint`).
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
