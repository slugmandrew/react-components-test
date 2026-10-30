import { FC } from "react"
import { Spotlight, SpotlightProps } from "@mantine/spotlight"
import { Icon } from "../Icon/Icon"
import "@mantine/spotlight/styles.css"
import classes from "./QuickNavigation.module.css"

export type QuickNavigationProps = Pick<
  SpotlightProps,
  "actions" | "store" | "shortcut" | "limit" | "nothingFound" | "onSpotlightOpen" | "onSpotlightClose"
> & {
  label?: string
  placeholder?: string
}

/**
 * Searchable command palette. Applications supply permitted actions and navigation callbacks.
 *
 * @param actions Actions or action groups displayed by Spotlight.
 * @param store Optional Spotlight store for controlling an isolated palette.
 * @param shortcut Keyboard shortcuts. Defaults to Mod+K and Mod+Shift+F.
 * @param limit Maximum number of visible results. Defaults to 7.
 * @param nothingFound Content displayed when the query has no matching actions.
 * @param label Accessible name of the palette and search field.
 * @param placeholder Search field placeholder.
 * @param onSpotlightOpen Optional callback when the palette opens.
 * @param onSpotlightClose Optional callback when the palette closes.
 */
export const QuickNavigation: FC<QuickNavigationProps> = ({
  actions,
  store,
  shortcut = ["Mod + K", "Mod + Shift + F"],
  limit = 7,
  nothingFound = "Nothing found...",
  label = "Quick navigation",
  placeholder = "Search...",
  onSpotlightOpen,
  onSpotlightClose,
}) => (
  <Spotlight
    actions={actions}
    store={store}
    shortcut={shortcut}
    limit={limit}
    nothingFound={nothingFound}
    classNames={classes}
    attributes={{ content: { "aria-label": label } }}
    highlightQuery
    clearQueryOnClose
    onSpotlightOpen={onSpotlightOpen}
    onSpotlightClose={onSpotlightClose}
    searchProps={{ "aria-label": label, leftSection: <Icon name={"magnifying-glass"} />, placeholder }}
  />
)
