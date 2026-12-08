# Lasernet React Components

Shared React component library for Lasernet products. This repository contains:

- The published component library and shared hooks in `src/lib`
- Exported Playwright-oriented test utilities in `src/lib/test-utils`
- A local sandbox app in `src/` for scenarios that need real routing or richer integration flows
- Storybook coverage for the component surface
- Playwright coverage aimed at the sandbox app and the exported test utilities

## Start Here

- Read [AGENTS.md](AGENTS.md) for repo-specific guidance for AI agents and maintainers
- Read [docs/testing-workflows.md](docs/testing-workflows.md) for the testing model and change checklist
- Compare against the live Storybook at [components.lasernet.dev](https://components.lasernet.dev/) when local behavior looks suspicious

## Repository Layout

`src/lib`
: Published library code. Components live under `src/lib/components`, hooks under `src/lib/hooks`, and package entrypoints in `src/lib/main.ts` and `src/lib/testing.ts`.

`src/global`
: Shared exported types, and the curated Font Awesome icon subset in `src/global/icons.ts`.

`src/storybook`
: Storybook docs, shared mocks, and story helpers.

`src/pages`, `src/App.tsx`, `src/Router.tsx`
: The sandbox app used by `yarn start`. This is the main target for Playwright end-to-end coverage.

`playwright`
: Fixtures, page models, and tests for the sandbox app.

`.storybook`
: Storybook runtime and snapshot test-runner configuration.

## Package Surface

The package publishes two primary entrypoints:

- `@formpipe/react-components`
- `@formpipe/react-components/testing`

The main entrypoint is defined in [src/lib/main.ts](src/lib/main.ts). Test utilities are exported from [src/lib/testing.ts](src/lib/testing.ts).

The library is built with Vite in library mode (see [vite.config.ts](vite.config.ts)). Each component is emitted as its own entry point so consumers can import only what they need, and per-component CSS is code-split and exposed through the `exports` map in [package.json](package.json).

## Node.js Setup

Use Node.js 24.22.1 (pinned in .nvmrc and all pipelines) and the repository's Yarn 4.17.0.
With nvm, run:

```bash
nvm install
nvm use
corepack enable
yarn install --immutable
```

Node.js 24.22.1 is the minimum patched Node 24 release for the October 2026
Brotli security update. Update .nvmrc and the pipeline pins together when adopting a newer patch.

## Common Commands

```bash
yarn start
yarn build
yarn test
yarn test:unit
yarn test:components
yarn test:storybook
yarn test:coverage:unit
yarn test:coverage:components
yarn test:coverage:storybook
yarn test:coverage
yarn test:coverage:publish
yarn storybook
yarn playwright-test
yarn playwright-test-ui
```

## Development Workflow

For most component changes:

1. Update the component or hook under `src/lib`
2. Update exports if the public surface changed
3. Update or add Storybook stories near the component
4. Update or add test utilities in `src/lib/test-utils` when the interaction surface changes
5. Update the sandbox app route or showcase page when Playwright needs a stable integration target
6. Run the relevant test commands and refresh snapshots when intended

This repo deliberately keeps components and their testing helpers close together so both evolve in sync.

## Consumer Usage

Consumers typically install the package and wrap their app in `FormpipeMantineProvider`:

```tsx
import "@formpipe/react-components/style.css"
import "@formpipe/react-components/Button.css"
import { Button, FormpipeMantineProvider } from "@formpipe/react-components"

export function App() {
  return (
    <FormpipeMantineProvider>
      <Button>Example</Button>
    </FormpipeMantineProvider>
  )
}
```

### Collections

Call `useCollection` once in the page and spread its controller into the controls and layout.
Each component accepts only the fields it consumes as direct props, plus its own presentation options.
`CollectionLayout` maps visible items with stable keys and chooses the supplied grid or list renderer.
Selection, permissions, actions and group headings stay with the page.

```tsx
const collection = useCollection({ label: "users", items: users, ...userCollection })

return (
  <>
    <SectionHeader
      leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
      rightSection={[<CollectionDisplayOptions key={"display"} {...collection} sortLabel={"Username"} />]}
    />
    <CollectionLayout
      {...collection}
      getKey={(user) => user.username}
      renderGridItem={(user) => <UserCard {...user} />}
      renderListItem={(user) => <UserCollectionRow {...user} />}
    />
  </>
)
```

Search and display options can live independently in a page header, a `SectionHeader`, or another page location.
`CollectionLayout` shows the filtered count above the results and a clear-filter message when there are no matches.
An empty source shows “No {label} yet.”, including while searching. Creation actions stay outside the layout, owned by the page.
For grouped results, pass `groups` containing stable keys, caller-rendered headings and partitions of `collection.items`
to one layout. Feedback appears once above all groups, even when no groups contain matches.
Grid mode uses `CardGrid` container breakpoints (one column below 48rem, up to eight at 192rem); list mode uses a gapless `Stack`.
Renderers retain their own card/row dimensions and text styles.
Collection rows use plain Mantine layout with always-visible desktop actions and mobile menus.
On `ActionCard` and `ListItem`, `modified` shows an unsaved-changes dot beside the title and sets `data-modified`.
Active and featured states expose data attributes for caller styling; disabled and featured action restrictions still apply.
Import the provider and rendered cards/controls' styles (including `ActionIcon.css` for row actions); rows need no dedicated stylesheet.
`CardGrid` and `Stack` use the Mantine styles supplied by the provider; no Collection or CardGrid stylesheet is required.

Collections are not paginated. `CollectionLayout` shows the first 100 matches and, while more remain,
a “Showing x of y” summary and a Show more button that adds the next 100 below; pass `batchSize` to
`useCollection` to change the batch. Query, sort and grouping changes return to the first batch.
Query, sort and the revealed items reset on unmount. View, density and grouping are user preferences saved to
local storage under `lasernet-collection-preferences`: view and density are shared by every collection,
grouping is remembered per `label`. A saved preference takes precedence over `defaultView`,
`defaultDensity` and `defaultGroupBy`; restrict `availableViews` or `availableDensities` to force a presentation.
Grouping happens before batches are revealed,
with group order independent of sort direction, so a group can be partly shown until more is revealed.
See the Collection stories for grouping, detached controls and caller-owned selection.

### Document previews

`DocumentViewer` measures its container; give it a bounded height. PDFs use a continuous
scrolling list and render canvases/text layers only near the viewport. The toolbar tracks
the visible page and provides previous/next page, zoom, and fit-to-window controls.

```tsx
import { DocumentViewer } from "@formpipe/react-components"
import "@formpipe/react-components/DocumentViewer.css"
;<div style={{ height: 600 }}>
  <DocumentViewer data={pdfBlob} contentType="application/pdf" highlightTerms={["pension", "payment"]} highlightOperator="EXACT_PHRASE" />
</div>
```

Search highlighting is optional. `ALL_WORDS` (the default) and `ANY_WORD` highlight each
matching whole word; `EXACT_PHRASE` preserves word order and repetitions, including
phrases across PDF text items or page boundaries. Matches are case-insensitive and
Unicode-normalized. The navigator counts occurrences, focuses each match, and lets users
hide highlighting while retaining selectable text. Match counting scans text sequentially
without rendering every page and stops when the document or query changes.

These highlights are a visual aid: PDF text extraction can differ from server indexing,
and words split within a PDF text-item boundary are not reassembled. Image-only scanned
PDFs need an existing text layer for selection and highlighting; the viewer does not run OCR.

### Sticky page headers

`Page` owns its vertical scroll area and keeps `PageHeader` below the app bar.
The header becomes compact after scrolling and restores its full size at the top.
Mobile actions remain full size in a slide-up tray that hides on scroll-down and reappears on scroll-up or at the top; only the header text and spacing compact.
The tray hides while navigation or a drawer is open and reserves space so it cannot cover the final page content. Side panels scroll independently.

Load the provider stylesheet first, then component styles when consuming the built package:

```tsx
import "@formpipe/react-components/style.css"
import "@formpipe/react-components/Page.css"
import "@formpipe/react-components/PageHeader.css"
import "@formpipe/react-components/Title.css"
import "@formpipe/react-components/Button.css"
import "@formpipe/react-components/ActionIcon.css"
```

`Button`, `ActionIcon`, and `Title` inherit compact sizing without being cloned or remounted.
Custom controls can read `--page-header-button-height`, `--page-header-button-padding`,
`--page-header-button-font-size`, and `--page-header-action-icon-size`, with their own normal-size fallbacks.
Search inputs, selects, and Dropdown targets use `--page-header-input-height` and
`--page-header-input-font-size` to compact with the buttons. Mobile controls retain their normal sizes.
The desktop header stays on one row, truncating the title to make room for controls.
Other custom controls keep their existing sizing unless they consume these properties.

Standalone `PageHeader` also supports window scrolling. In a custom scroll container,
set `--page-header-sticky-top` on the container to the required offset (usually `0px`).
Sticky positioning requires the header's containing block to span the scrolling content.
Very short pages retain the expanded header to avoid scrollbar flicker.

### Sticky page tabs

Use `<Tabs.List data-sticky>` to keep page-level navigation below the page header.
`Page` supplies `--page-sticky-offset` from the header's measured height, including
during its compact transition. Without a Page, the offset defaults to `0px` and
can be supplied by the surrounding layout.

Keep the tab list and panels together inside Page content, and let Page own vertical
scrolling instead of wrapping each panel in a ScrollArea. Tabs remain in normal flow
until they reach the header, then stick for the height of their containing Tabs.
Omit `data-sticky` for ordinary tabs in cards, dialogs, or other local sections.

The compact header casts a bottom shadow. Inside `Page`, that shadow transfers to
sticky tabs only while they are pinned below the header, avoiding a double shadow.
It returns to the header when the tab section leaves the sticky area. At the top
of the page neither section casts a shadow; no additional consumer props are needed.

See AppLayout's **With Sticky Tabs**, **With Sticky Tabs Mobile**, and
**With Delayed Sticky Tabs** stories.

### Selection actions

Use `SelectionActionBar` in `PageHeader.titleSection` for the current selection.
The bar disappears when `selectedCount` is zero. The app owns the selection state,
action callbacks, permissions, and any confirmation dialogs.

```tsx
import "@formpipe/react-components/SelectionActionBar.css"
;<Page
  header={{
    title: "Document Search",
    highlight: "Document",
    titleSection:
      selectedCount > 0 ? (
        <SelectionActionBar selectedCount={selectedCount} selectionLabel={`${selectedCount} documents selected`} onClear={clearSelection} actions={actions} />
      ) : undefined,
    rightSection: [
      <Button key="save" onClick={saveSearch}>
        Save search
      </Button>,
    ],
  }}>
  {content}
</Page>
```

`titleSection` replaces the title and left section. Right-hand actions, secondary
actions, and the mobile action tray remain available. The title remains available
to screen readers; the description is unchanged. Pass `undefined` or `null` to
restore the normal header. The bar stays at the title's usual left edge as the
header shrinks. Only vertical padding changes in the bar: text, icons, gaps, and
horizontal positions stay the same, so scrolling does not change which labels fit.

All action labels appear when they fit in the available width. Otherwise every
action switches to an icon with a tooltip; labels return when space increases.
If even the icons cannot fit, remaining actions move into a labeled overflow menu.
Mobile always uses icons with 44px touch targets and horizontal scrolling instead
of an overflow menu. Its selection count is available to screen readers only.
Sizing is automatic, including alongside page controls or side panels; no display
mode needs configuring. The bar itself has no fixed or sticky positioning.

Each action requires a stable `id`, `label`, `icon`, and `onClick`. Icons can be
names or `IconProps[]` stacks. Optional `disabled`, `disabledReason`, and
`destructive` props control availability and overflow-menu presentation.
Override `selectionLabel`, `clearLabel`, `moreLabel`, and `ariaLabel` for localized text.
See **Lasernet / SelectionActionBar** for desktop, mobile, resizing, and header stories.

### Card secondary actions

Each `FormpipeMenuItem` now requires an `icon`, including PageHeader actions.
Cards reveal tooltip-equipped icon buttons on desktop hover or keyboard focus,
with their space always reserved. Touch devices keep actions visible, and mobile
retains the labeled menu. ActionCard and ListCard share the existing
bottom row with clipped secondary text, preserving their fixed heights.
Custom BaseCard compositions can use `bottomSection` for this shared row.

The card root is a section; its primary action is a separate native button so
secondary buttons are never nested inside it. A BaseCard ref targets that primary
button (null without a primary action). Tests should select the primary button by
its accessible name or use `BaseCardObj.PrimaryAction`; `triggerSecondaryAction`
handles both desktop icons and the mobile menu.

`ActionIconStack` has been removed. Use `ActionIcon` instead, rename the `icons`
prop to `icon`, and rename each layer's `icon` field to `name`. The non-button
`IconStack` component remains available.

An action's `icon` accepts either an icon name or an `IconProps[]` stack, drawn
in array order. The same shape works in `ActionIcon`, card actions, and PageHeader
menus. Keep the accessible name on the button or menu item:

```tsx
const createSearch: FormpipeMenuItem = {
  label: "Create search",
  icon: [
    { name: "magnifying-glass", transform: { size: 14, x: -2, y: 2 } },
    { name: "circle-plus", transform: { size: 8, x: 5, y: -5 } },
  ],
  onClick: openCreateSearch,
}

;<ActionIcon icon={createSearch.icon} aria-label={createSearch.label} onClick={createSearch.onClick} />
```

### Icons

Use icons through the `Icon` component, passing a `name` from our curated subset:

```tsx
import { Icon } from "@formpipe/react-components"
;<Icon name="circle-check" size="lg" />
```

Valid names are the `FormpipeIcon` union, derived from the keys of [src/global/icons.ts](src/global/icons.ts). To add an icon, import it into that file and add a keyed entry — no consumer changes are required.

## Dependencies

Consumers install a single package and provide its peer dependencies. Everything else the components need at runtime is bundled into the published `dist`, so consumers do not declare it.

- **Peer dependencies** (consumer-provided): React, the Mantine packages, `dayjs`, and `zustand`. See `peerDependencies` in [package.json](package.json) for the authoritative list and versions.
- **Bundled dependencies**: all other runtime dependencies are inlined into the build output.

### Font Awesome

This library uses Font Awesome Pro icons, but **consumers need no Font Awesome packages and never need access to the Font Awesome registry.**

- The icon subset we use is bundled directly into the build output. There are no `@fortawesome/*` imports in the published `dist`, and the generated type declarations reference only local, Font Awesome-free types (`BundledIcon` in [src/global/icons.ts](src/global/icons.ts) and `IconTransform` in [src/global/types.ts](src/global/types.ts)).
- The `@fortawesome/*` packages are `devDependencies` of this repo only. **This library's build is the only thing that ever authenticates against the Font Awesome API**, using the scope configured in `.yarnrc.yml`.
- As a result, consuming apps require no Font Awesome license, no `@fortawesome` registry scope in their `.npmrc`/`.yarnrc.yml`, and no registry token to install or type-check against `@formpipe/react-components`.

To upgrade or change the icon set, edit [src/global/icons.ts](src/global/icons.ts) and rebuild — the change flows to consumers through the bundle with no action on their side.
