import { FC } from "react"
import { Spotlight, SpotlightProps } from "@mantine/spotlight"
import { Icon } from "../Icon/Icon"
import "@mantine/spotlight/styles.css"
import classes from "./QuickNavigation.module.css"

export type QuickNavigationProps = Pick<SpotlightProps, "actions" | "store" | "onSpotlightOpen" | "onSpotlightClose">

/**
 * Searchable command palette. Applications supply permitted actions and navigation callbacks.
 *
 * @param actions Actions or action groups displayed by Spotlight.
 * @param store Optional Spotlight store for controlling an isolated palette.
 * @param onSpotlightOpen Optional callback when the palette opens.
 * @param onSpotlightClose Optional callback when the palette closes.
 */
export const QuickNavigation: FC<QuickNavigationProps> = ({ actions, store, onSpotlightOpen, onSpotlightClose }) => (
  <Spotlight
    actions={actions}
    store={store}
    shortcut={["Mod + K", "Mod + Shift + F"]}
    limit={7}
    nothingFound={"Nothing found..."}
    classNames={classes}
    attributes={{ content: { "aria-label": "Quick navigation" } }}
    highlightQuery
    clearQueryOnClose
    onSpotlightOpen={onSpotlightOpen}
    onSpotlightClose={onSpotlightClose}
    searchProps={{ "aria-label": "Quick navigation", leftSection: <Icon name={"magnifying-glass"} />, placeholder: "Search..." }}
  />
)
