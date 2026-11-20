# Collection branch rebase and accessibility follow-up

Rebased `task/74106-collection-controls` onto `origin/master` at `5292662` on 20 November 2026. All 40 collection commits were replayed. The pre-rebase source remains at `task/74106-collection-controls-backup` (`3bfbffe`).

## Preserved and adapted

- Retained master's accessibility changes to ActionIcon, SectionHeading, drawers, sidebar keyboard handling, expandable panels, tables, checkboxes, icons, and their supporting tests/helpers.
- Kept the collection framework, card/list layouts, density controls, UserCard redesign, PageHeader controls, and branch styling.
- Carried the disabled-action fix from the deleted BaseCard into BaseItem: an action remains a native disabled button, with `type="button"`, rather than becoming a section. Display-only items remain sections. Tests cover both card and item modes.
- Carried ListCard's non-heading title semantics into ListItem. ActionCard already uses a paragraph; InfoCard and StatCard retain master's span titles. Updated affected story selectors.
- Added the required accessible labels to the new PageHeader icon controls and migrated master's SectionHeading showcase to the new ActionCard props.
- Removed UserCard's reference to a nonexistent label element. User cards and list items now retain an accessible username; disabled-state tests cover both layouts.
- Retained master's new application components and package exports. Aligned its new `@mantine/spotlight` dependency and peer dependency with the branch's Mantine 9.8.1 version.

## Superseded implementation to revisit

| Old implementation                                   | Rebase decision                                                             | Follow-up for the new structure                                                                                                                                                           |
| ---------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ListCard's modified icon and unsaved-changes tooltip | Kept the new ActionCard/ListItem indicator design; did not restore ListCard | Give the modified state an accessible text description and a discoverable explanation for keyboard and pointer users. The current bare Indicator does not carry the old explanatory text. |
| Modified background changed to gray 3 / dark 3       | Preserved the branch's gray 0 / dark 5 tokens and newer card styling        | Review contrast and non-colour state cues across light/dark themes, card/list views, and densities. Check remaining consumers of the shared token.                                        |
| BaseCard and its old stories/tests                   | Kept their deletion; ported applicable disabled semantics into BaseItem     | Continue coverage through BaseItem, ActionCard, ListItem, and UserCard rather than restoring the old component.                                                                           |
| Deleted FormpipeComponents sandbox page              | Kept the deletion                                                           | Its icon labels do not need restoring; the retained showcase uses the new API.                                                                                                            |

## Existing issues surfaced by validation

These remain for the next collection accessibility pass; the rebase does not redesign the new interaction structure.

1. **Secondary actions:** desktop actions are clickable Boxes rather than keyboard-operable buttons. Mobile action buttons are nested inside the primary BaseItem button. Review sibling primary/secondary controls, accessible names, focus order, and disabled behavior while preserving the layouts.
2. **Modified state:** ListItem consumes `modified` without forwarding it to BaseItem; existing tests still expect `data-modified`. Decide the intended state contract alongside the accessible indicator treatment.
3. **User status:** deactivated-user tests expect an accessible status icon, but the current icon is decorative and its explanation is in a tooltip. Preserve the status information for assistive technology.
4. **Browser stories:** some layout assertions, overflow-tooltip interactions, and UserGrid view-switch expectations predate the new structure. Diagnose behavior and stale expectations before changing assertions.
5. **Published testing helpers:** BaseCardObj still selects `[data-card-primary-action]` and a named actions group; ActionCardObj.Header still selects a heading. Reconcile these with the new structure and add integration coverage during the follow-up.

## Verification

- `yarn build` passed, including source/test typechecking and the DocumentViewer build assertion.
- Scoped Prettier checks and `git diff --check` passed.
- Full `yarn test:unit`: **370 passed, 21 failed** across 68 files. All 21 failing test cases also fail against the pre-rebase source; the comparison ran the four affected files with the same installed dependencies.
- Targeted Storybook Chromium run: **138 passed, 18 failed** across 12 files, covering BaseItem, ActionCard, BaseActionCard, ListItem, UserCard, Collection, InfoCard, StatCard, SectionHeading, Sidebar, ActionIcon, and PageHeader. All 18 failing story cases also fail against the pre-rebase source. The baseline had 19 failures in the four affected story files; Collection's Long Labels story now passes.
- Playwright integration and coverage measurements were not run. Passing checks above are not a claim that the remaining collection accessibility work is complete.

The rebase and integration fixes are local; the remote collection branch has not been updated.
