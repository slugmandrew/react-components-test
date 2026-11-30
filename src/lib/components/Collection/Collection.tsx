import { Box, Group, Pagination, Stack, Text } from "@mantine/core"
import { Button } from "../Button/Button"
import { MessageBox } from "../MessageBox/MessageBox"
import { CollectionController, CollectionGroup } from "../../hooks/useCollection"
import { CollectionDensity } from "../../utils/collection"
import { FC, Fragment, Key, ReactElement, ReactNode } from "react"
import { CardGrid } from "../CardGrid/CardGrid"
import { RowGrid } from "../RowGrid/RowGrid"
import { SectionHeading } from "components/SectionHeading/SectionHeading"

type CollectionFeedbackProps = Pick<CollectionController<unknown>, "label" | "query" | "setQuery" | "count" | "total">

export type CollectionPaginationProps = Pick<CollectionController<unknown>, "page" | "pageSize" | "pages" | "count" | "setPage">

export type CollectionLayoutProps<T> = Pick<CollectionController<T>, "items" | "view" | "label" | "query" | "setQuery" | "count" | "total"> & {
  getKey: (item: T) => Key
  renderGridItem: (item: T, density: CollectionDensity) => ReactNode
  renderListItem: (item: T, density: CollectionDensity) => ReactNode
  density?: CollectionDensity
  groups?: CollectionGroup<T>[]
  renderGroupHeader?: (group: CollectionGroup<T>) => ReactNode
}

/**
 * Displays the current page from `useCollection`. Spread the same controller into the layout,
 * controls and pagination so they share the query, view and page.
 *
 * Grid view uses `CardGrid` columns that respond to the container width. List view stacks items
 * in a bordered, gapless `RowGrid`. Import `@formpipe/react-components/RowGrid.css` for its border
 * styling. Each item renderer controls its own dimensions, text, selection and actions.
 *
 * One layout shows filter feedback above all groups. An empty source shows “No {label} yet.”
 * even while searching. A search with zero matches offers a Clear filter button. Place any
 * creation action alongside the layout.
 *
 * @param items - Filtered and ordered items on the current page, used when `groups` is omitted.
 * @param view - Selects the grid or list renderer for every visible item.
 * @param density - Second argument to the active renderer. Defaults to `"regular"`. Forward it
 * to components such as `ActionCard` or `ListItem` with `density={density}` to apply the setting.
 * Renderers that only need the item can omit this argument.
 * @param label - Plural collection name used in counts and empty messages.
 * @param query - Current filter text. A nonblank query enables feedback for a nonempty source.
 * @param setQuery - Called with an empty string when the user selects Clear filter.
 * @param count - Number of matching items across all pages and groups.
 * @param total - Number of source items before filtering.
 * @param getKey - Returns a stable, unique React key for each item. The controller supplies its `getId` accessor.
 * @param renderGridItem - Renders an item in grid view.
 * @param renderListItem - Renders an item in list view.
 * @param groups - Current-page groups in display order. Each group with visible items gets its own heading and grid or list.
 * @param renderGroupHeader - Replaces the default `SectionHeading`, which shows the group label.
 * Receives the group key, label, current-page items and count of all matches in that group across pages.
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
  getKey,
  renderGridItem,
  renderListItem,
  groups,
  renderGroupHeader,
}: CollectionLayoutProps<T>): ReactElement => {
  const renderItems = (visibleItems: T[]) => {
    const content = visibleItems.map((item) => (
      <Fragment key={getKey(item)}>{view === "grid" ? renderGridItem(item, density) : renderListItem(item, density)}</Fragment>
    ))
    return view === "grid" ? <CardGrid>{content}</CardGrid> : <RowGrid bordered>{content}</RowGrid>
  }
  return (
    <Stack>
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
    </Stack>
  )
}

/**
 * Shows the one-based range of visible items and a page selector when the collection spans
 * multiple pages. Grouped collections use one selector for the whole collection.
 *
 * @param page - Current one-based page, already clamped by `useCollection`.
 * @param pageSize - Maximum items per page. Omit to hide pagination.
 * @param pages - Number of pages of matching items. The selector and range are hidden for fewer than two pages.
 * @param count - Total matches across all pages, used to cap the last visible item number.
 * @param setPage - Called with the one-based page selected by the user.
 */
export const CollectionPagination: FC<CollectionPaginationProps> = ({ page, pageSize, pages, count, setPage }) => {
  if (!pageSize || pages < 2) return null
  return (
    <Group justify={"space-between"} mt={"md"}>
      <Text size={"sm"} c={"dimmed"}>
        Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, count)} of {count}
      </Text>
      <Pagination size={"md"} gap={4} siblings={0} value={page} total={pages} onChange={setPage} aria-label={"Collection pages"} />
    </Group>
  )
}

/**
 * Announces the filtered count in a polite live region for a nonempty source and a nonblank query.
 * When the search has zero matches, also shows a message with a Clear filter button.
 *
 * @param label - Plural collection name used in the count and message.
 * @param query - Current filter text. Leading and trailing whitespace are ignored when checking for a blank query.
 * @param setQuery - Called with an empty string to clear the filter.
 * @param count - Number of matching items across all pages and groups.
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
