# Theme colours: petroleum actions and neutral surfaces

The palette is defined in `src/lib/components/FormpipeMantineProvider/FormpipeMantineProvider.tsx`.
Petroleum replaces brand blue/red accents in both colour schemes. The existing
black/grey page, sidebar and card surfaces remain unchanged; dark mode does not
use navy surfaces. Typography, spacing, radii and public component APIs are unchanged.

## Palette roles

- `petroleum`: default Mantine actions, shared buttons, links, heading highlights,
  user badges, focus outlines and selected navigation.
- `gray` / `dark`: existing Mantine neutral surfaces and text.
- `blue`: explicit informational status colours and consumer opt-in use.
- `red`: errors and destructive actions, not brand decoration.
- `green` / `yellow`: success and warning states.
- `brown`: optional warm palette.

The petroleum ramp retains the brand anchors at shade 5 (Light Petroleum,
`#149A96`), 6 (Petroleum, `#007B7B`) and 8 (Dark Teal, `#034D4E`). Its stored OKLCH
values are rounded; exact hex anchors remain in `theme.other.brandColors`.
Intermediate shades are UI extensions of the brand palette.

## Semantic variables

| Variable                | Light       | Dark            |
| ----------------------- | ----------- | --------------- |
| `--surface-color`       | petroleum 6 | petroleum 6     |
| `--surface-color-hover` | petroleum 8 | petroleum 8     |
| `--accent-color`        | petroleum 6 | petroleum 6     |
| `--accent-text-color`   | petroleum 8 | petroleum 2     |
| `--outline-color`       | petroleum 6 | petroleum 4     |
| `--active-bg`           | petroleum 0 | petroleum 9     |
| `--mantine-color-body`  | `#fcfcfc`   | existing dark 8 |

Filled actions retain white labels in both modes. Petroleum text is separately
paired with the surface: Dark Teal for light mode, a pale petroleum shade for
dark mode. Mantine's petroleum text, light and outline variants follow the same
pairing; filled hover uses shade 8. The dark petroleum fill is explicitly shade 6 with white labels; the global
primary-shade settings stay unchanged so other named status palettes retain
their existing shades.

The sidebar and selected cards share the fixed `--active-bg` theme token:
petroleum 0 in light mode and petroleum 9 in dark mode. Expanded links and
floating submenu items share the same tokens. Neutral hover states stay neutral.
Custom palette outline hover backgrounds likewise use fixed shade 0 in light mode
and shade 9 in dark mode. Component state colours should reference theme shades
or semantic tokens, not derive their own mixtures against local backgrounds.

## Contrast and verification

White on exact Petroleum is approximately 5.10:1 (AA normal text); white on Light
Petroleum is only 3.45:1, so Light Petroleum is not substituted into white-labelled
filled actions. Text on neutral surfaces uses the separate text token instead.

`Examples/Colors/Theme contrast / Petroleum actions and selection` checks both
schemes in a real browser: filled, outline and light actions at rest and on hover
at 4.5:1, selected sidebar labels and links at 7:1, and featured-card text and
heading highlights at 4.5:1. The general `Text on brand colours` story remains to
check the wider palette; its pre-existing teal-action contrast failure is outside
this petroleum change. Passing the targeted story is not whole-library WCAG
certification. Explicit palette shades and consumer overrides need their own checks.

## Light-variant chips in dark mode

Custom OKLCH palettes use their existing shade 8 for light-variant backgrounds
and shade 7 for hover. Mantine's `darken()` does not parse these OKLCH colours and
would otherwise generate solid black. No extra colours are introduced. Status
labels retain the light foreground from their palette; petroleum retains its
separate accessible text token. `Status chip colours` verifies distinct coloured
fills and 7:1 label contrast for archived, review and processing in both modes.
