# Theme colours: Quiet precision

The palette is defined in `src/lib/components/FormpipeMantineProvider/FormpipeMantineProvider.tsx`,
using the Lasernet Brand Guidelines v1.2 (October 2026). The existing `primary` /
`secondary` names and CSS variables remain available. Typography, spacing, radius
and component APIs are unchanged in this colour pass.

## Palette roles

The names are historical: **primary is the brand accent**, replacing the old red
with Petroleum; **secondary is the main action palette**, retaining a distinct
navy-blue identity. Mantine's `primaryColor` therefore remains `secondary`.
Buttons, featured action cards, links and selected controls use blue. Navigation
accent stripes, tab accents and heading highlights use Petroleum shades.
Dark mode keeps these roles distinct with lighter blue action fills and Light Petroleum accents.

| Palette        | Role                                                            | Exact brand anchors                |
| -------------- | --------------------------------------------------------------- | ---------------------------------- |
| primary / teal | Petroleum accents, selection indicators and graphics            | 4: #149A96; 6: #007B7B; 9: #034D4E |
| secondary      | Navy-blue actions, links and interactive states                 | 9: #111D32                         |
| gray           | Cool neutral light surfaces and slate text                      | 7: #434D59; 9: #111D32             |
| dark           | Light text through navy surfaces, in Mantine's dark-shade order | 0: #FAF5EB; 6: #111D32             |
| navy           | Muted navy scale                                                | 9: #111D32                         |
| blue           | Information                                                     | 1: #C8E8FE; 9: #03324A             |
| green          | Success                                                         | 1: #CEEBD9; 9: #063721             |
| yellow         | Warning                                                         | 1: #F8E1AA; 9: #382C0D             |
| warm           | Optional warm surfaces                                          | 0: #FAF5EB; 2: #E9DCCD; 9: #30271D |

Version 1.2 changes Petroleum to **#007B7B** and names the previous #149A96
**Light Petroleum**. Both are available through `theme.other.brandColors` and the
`--brand-color-petroleum` / `--brand-color-light-petroleum` CSS variables.

Red remains the error/destructive palette. Other named palettes remain separate
from the primary accent and secondary action roles.

The starting ramps were generated with `@mantine/colors-generator` 9.4.0, the package
behind [Mantine's colour generator](https://mantine.dev/colors-generator/).
They are stored as static, typed 10-shade tuples: no generator dependency was added.
Deep brand seeds produce an abrupt final step in the generator, so the ramps were
manually tuned to preserve brand anchors, progressive lightness and useful UI shades.
Intermediate shades are UI extensions, not additional brand colours.

## Semantic variables

| Variable                    | Light                    | Dark                    |
| --------------------------- | ------------------------ | ----------------------- |
| --surface-color             | Navy blue #234F78        | Light blue #7E9FC8      |
| --surface-color-hover       | Deeper blue #193D60      | Lighter blue #94B5DC    |
| --surface-contrast-color    | White #FFFFFF            | Navy #111D32            |
| --accent-color              | Petroleum #007B7B        | Light petroleum #149A96 |
| --accent-color-hover        | Deeper petroleum #006B6C | Light teal #88D6CF      |
| --accent-contrast-color     | White #FFFFFF            | Navy #111D32            |
| --link-color                | Navy blue #234F78        | Pale blue #B8CEE9       |
| --accent-text-color         | Deep petroleum #006B6C   | Light teal #88D6CF      |
| --mantine-color-body        | Cool neutral #F5F7F7     | Deep navy #0C1525       |
| --active-bg                 | Pale blue #EDF3FA        | Deep blue #1B304B       |
| --mantine-color-placeholder | Slate grey #434D59       | Light slate #BAC6D0     |

Use surface/accent contrast variables for content on those fills. Navy-blue and
Petroleum fills in light mode use pure white text for a crisper, higher-contrast appearance. Use link or accent
text variables for coloured text on normal surfaces. Light Petroleum is unsuitable
for small text on light surfaces. Borders used to identify controls use
`--outline-color`; subtle container separators use `--border-color`.

## Text contrast

WCAG 2.2 AA requires **4.5:1 for normal text** and **3:1 for large text**;
AAA raises those thresholds to 7:1 and 4.5:1 respectively. Our small labels use
the normal-text threshold, even when bold. Ratios below are rounded for display;
checks use unrounded values.

| Foreground / background            | Contrast | Normal text                       |
| ---------------------------------- | -------- | --------------------------------- |
| White / Petroleum                  | 5.10:1   | AA                                |
| Navy / Light Petroleum             | 4.89:1   | AA                                |
| White / blue action #234F78        | 8.53:1   | AAA                               |
| Navy / light blue action #7E9FC8   | 6.17:1   | AA                                |
| Slate Grey / light body surface    | 7.99:1   | AAA                               |
| Navy / light body surface          | 15.68:1  | AAA                               |
| Warm off-white / dark body surface | 16.81:1  | AAA                               |
| Navy / Petroleum                   | 3.31:1   | Fail — do not use for normal text |
| White / Light Petroleum            | 3.45:1   | Fail — do not use for normal text |

The v1.2 guide's contrast table retains some ratios from the previous Petroleum
colour. These values are calculated from the v1.2 hexadecimal colours, using the
[WCAG relative luminance formula](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
The guide's AAA aspiration is met for body text and default light-mode actions;
dark-mode blue actions and the signature Petroleum / Light Petroleum accent pairings meet AA for normal text.

Mantine generates palette text, fill and variant variables from the colour tuples
and primary shades. We do not duplicate those definitions. The exceptions are:

- Light-mode primary/teal outline foregrounds use Dark Teal: the generated Petroleum
  foreground falls to 4.44:1 on Mantine's tinted hover background over our light body.
- Dark-mode primary/secondary/teal filled hover shades move lighter: Mantine's default
  next darker shade does not retain 4.5:1 with navy text.

The theme pairs foregrounds explicitly for unshaded filled primary, secondary and
teal controls. Hover shades stay readable with the same foreground. Mantine's
built-in unshaded variant resolver needs a scheme-aware foreground because its
default foreground selection uses the light primary shade. Placeholders use the
supporting-text colour rather than low-contrast neutral grey.

Explicit shades (for example `color="primary.7"`), inline colour overrides,
`autoContrast={false}` and custom surfaces still need their own pairing checks,
including hover. Palette membership alone does not make every combination accessible.
Error text and required-field markers remain red; success text stays green.

## Verification

`Examples/Colors/Theme contrast` renders real shared and Mantine controls. Its
Storybook browser test checks text, badges, links, featured cards and placeholders
in both modes against 4.5:1. It composites translucent backgrounds before checking.
The normal colour swatches remain available under `Examples/Colors`.

Additional local browser checks cover filled/outline action hover states, selected
dates (including hover), multi-select pills, segmented controls, mobile active tabs,
and visible text/placeholder pairings on the sandbox home page.

Legacy snapshots are not updated. These are text-contrast checks for the themed
components and preview, not a certification of complete WCAG conformance.
