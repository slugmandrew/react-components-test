import { Box, Stack, Text } from "@mantine/core"
import { Button } from "../Button/Button"
import { MessageBox } from "../MessageBox/MessageBox"
import { CollectionController, CollectionGroup } from "../../hooks/useCollection"
import { CollectionDensity } from "../../utils/collection"
import { FC, Fragment, Key, ReactElement, ReactNode, useEffect, useRef } from "react"
import { CardGrid } from "../CardGrid/CardGrid"
import { RowGrid } from "../RowGrid/RowGrid"
import { SectionHeading } from "components/SectionHeading/SectionHeading"

type CollectionFeedbackProps = Pick<CollectionController<unknown>, "label" | "query" | "setQuery" | "count" | "total">

type CollectionShowMoreProps = Pick<CollectionController<unknown>, "label" | "count" | "remaining" | "showMore">

export type CollectionLayoutProps<T> = Pick<CollectionController<T>, "items" | "view" | "label" | "query" | "setQuery" | "count" | "total"> &
  Partial<Pick<CollectionController<T>, "remaining" | "showMore">> & {
    getKey: (item: T) => Key
    renderGridItem: (item: T, density: CollectionDensity) => ReactNode
    renderListItem: (item: T, density: CollectionDensity) => ReactNode
    density?: CollectionDensity
    groups?: CollectionGroup<T>[]
    renderGroupHeader?: (group: CollectionGroup<T>) => ReactNode
  }

/**
 * Displays the revealed items from `useCollection`. Spread the same controller into the layout
 * and controls so they share the query, view and revealed items.
 *
 * Large collections are revealed in batches. While matches remain hidden, a Show more button
 * and a "Showing x of y" summary follow the results; nothing else is needed from the page.
 * The summary is announced politely as it changes, and focus moves to the results when the
 * button is used for the last time, so keyboard focus is never lost with it.
 *
 * Grid view uses `CardGrid` columns that respond to the container width. List view stacks items
 * in a bordered, gapless `RowGrid`. Import `@formpipe/react-components/RowGrid.css` for its border
 * styling. Each item renderer controls its own dimensions, text, selection and actions.
 *
 * One layout shows filter feedback above all groups. An empty source shows “No {label} yet.”
 * even while searching. A search with zero matches offers a Clear filter button. Place any
 * creation action alongside the layout.
 *
 * @param items - Filtered and ordered items revealed so far, used when `groups` is omitted.
 * @param view - Selects the grid or list renderer for every visible item.
 * @param density - Second argument to the active renderer. Defaults to `"regular"`. Forward it
 * to components such as `ActionCard` or `ListItem` with `density={density}` to apply the setting.
 * Renderers that only need the item can omit this argument.
 * @param label - Plural collection name used in counts and empty messages.
 * @param query - Current filter text. A nonblank query enables feedback for a nonempty source.
 * @param setQuery - Called with an empty string when the user selects Clear filter.
 * @param count - Number of matching items across all groups, revealed or not.
 * @param total - Number of source items before filtering.
 * @param remaining - Number of matching items not yet revealed. Show more is hidden when zero or omitted.
 * @param showMore - Reveals the next batch. Show more is hidden when omitted.
 * @param getKey - Returns a stable, unique React key for each item. The controller supplies its `getId` accessor.
 * @param renderGridItem - Renders an item in grid view.
 * @param renderListItem - Renders an item in list view.
 * @param groups - Groups of revealed items in display order. Each group with visible items gets its own heading and grid or list.
 * @param renderGroupHeader - Replaces the default `SectionHeading`, which shows the group label.
 * Receives the group key, label, revealed items and count of all matches in that group.
 */
export const CollectionLayout = <T,>({
  items,
  view,
  density = "regular",
  label,
  query,
  setQuery,
  count,
  total,
  remaining = 0,
  showMore,
  getKey,
  renderGridItem,
  renderListItem,
  groups,
  renderGroupHeader,
}: CollectionLayoutProps<T>): ReactElement => {
  const results = useRef<HTMLDivElement>(null)
  const revealing = useRef(false)
  // The button unmounts with the last batch; move focus to the results rather than losing it to the page.
  useEffect(() => {
    if (revealing.current && !remaining) results.current?.focus({ preventScroll: true })
    revealing.current = false
  }, [remaining])
  const renderItems = (visibleItems: T[]) => {
    const content = visibleItems.map((item) => (
      <Fragment key={getKey(item)}>{view === "grid" ? renderGridItem(item, density) : renderListItem(item, density)}</Fragment>
    ))
    return view === "grid" ? <CardGrid>{content}</CardGrid> : <RowGrid bordered>{content}</RowGrid>
  }
  return (
    <Stack ref={results} tabIndex={-1} style={{ outline: "none" }}>
      <CollectionFeedback label={label} query={query} setQuery={setQuery} count={count} total={total} />
      {total === 0 ? (
        <Text size={"sm"} c={"dimmed"}>
          No {label} yet.
        </Text>
      ) : (
        count > 0 &&
        (groups
          ? groups
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <Stack key={group.key}>
                  {renderGroupHeader ? renderGroupHeader(group) : <SectionHeading>{group.label}</SectionHeading>}
                  {renderItems(group.items)}
                </Stack>
              ))
          : renderItems(items))
      )}
      {showMore && remaining > 0 && (
        <CollectionShowMore
          label={label}
          count={count}
          remaining={remaining}
          showMore={() => {
            revealing.current = true
            showMore()
          }}
        />
      )}
    </Stack>
  )
}

/**
 * Summarises how many matches are revealed and offers the next batch. One control serves the
 * whole collection, including grouped results.
 *
 * @param label - Plural collection name used in the summary.
 * @param count - Number of matching items, revealed or not.
 * @param remaining - Number of matching items not yet revealed.
 * @param showMore - Called when the user asks for the next batch.
 */
const CollectionShowMore: FC<CollectionShowMoreProps> = ({ label, count, remaining, showMore }) => (
  <Stack align={"center"} gap={"sm"} mt={"md"}>
    <Text size={"sm"} c={"dimmed"} aria-live={"polite"}>
      Showing {count - remaining} of {count} {label}
    </Text>
    <Button variant={"outline"} onClick={showMore}>
      Show more ({remaining} remaining)
    </Button>
  </Stack>
)

/**
 * Announces the filtered count in a polite live region for a nonempty source and a nonblank query.
 * When the search has zero matches, also shows a message with a Clear filter button.
 *
 * @param label - Plural collection name used in the count and message.
 * @param query - Current filter text. Leading and trailing whitespace are ignored when checking for a blank query.
 * @param setQuery - Called with an empty string to clear the filter.
 * @param count - Number of matching items across all groups, revealed or not.
 * @param total - Number of source items before filtering.
 */
const CollectionFeedback: FC<CollectionFeedbackProps> = ({ label, query, setQuery, count, total }) => {
  if (total === 0 || !query.trim()) return null
  return (
    <Stack gap={"xs"}>
      <Text size={"sm"} c={"dimmed"} role={"status"} aria-live={"polite"}>
        {count} of {total} {label}
      </Text>
      {count === 0 && (
        <MessageBox title={"No Results Found"}>
          <Stack justify={"space-between"} gap={"md"}>
            <Text>There are no {label} matching that search term.</Text>
            <Box style={{ flexShrink: 0 }}>
              <Button size={"sm"} variant={"outline"} leftIcon={"xmark"} onClick={() => setQuery("")}>
                Clear filter
              </Button>
            </Box>
          </Stack>
        </MessageBox>
      )}
    </Stack>
  )
}
