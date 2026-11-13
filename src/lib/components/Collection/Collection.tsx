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
 * Presents one collection's results, filtered count and empty states independently of its controls.
 * Maps visible items with stable keys into CardGrid's responsive columns or RowGrid's shared content-sized columns.
 * List renderers can return Row (including through a custom component) to align cells across visible items.
 * Each group has its own RowGrid and sizes columns independently. Import Row.css for published list layouts.
 * Item renderers own card/row sizing and text presentation; layout does not override their styles.
 * Owns no collection state; selection, permissions and actions stay with the caller.
 * An empty source shows "No {label} yet." regardless of query. A nonempty source with no
 * filter matches instead shows the clear-filter message. Creation actions belong outside the layout.
 * @param items - Visible items after filtering, ordering and pagination.
 * @param view - The controller's single effective grid/list view.
 * @param density - Item density passed to both renderers; defaults to regular.
 * @param label - Plural collection label used in result feedback.
 * @param query - Current filter text.
 * @param setQuery - Updates the query; the no-results action clears it.
 * @param count - Total matching items across all pages and groups.
 * @param total - Source item count before filtering.
 * @param getKey - Stable, unique item key, supplied by the controller from getId unless overridden.
 * @param renderGridItem - Renders one grid item with the current density; only called in grid view.
 * @param renderListItem - Renders one list item with the current density; only called in list view.
 * Forward density to ActionCard or ListItem with density={density}. Existing one-argument renderers remain supported.
 * Render callbacks can supply different content, props and actions for each presentation.
 * @param groups - Current-page groups derived by useCollection. Omit for the flat collection.
 * Each group renders its label using SectionHeading by default. Empty groups are omitted.
 * Use one layout for all groups so global feedback is shown exactly once.
 * @param renderGroupHeader - Optional replacement for a group heading. Receives its key, label,
 * current-page items and matching count across all pages.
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
 * Shows the visible item range and page selector only when pagination spans multiple pages.
 * @param page - Clamped one-based current page.
 * @param pageSize - Items per page; omit to hide pagination.
 * @param pages - Number of available pages.
 * @param count - Total matching items across all pages.
 * @param setPage - Requests a page; the controller clamps it to the available range.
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
 * Announces filtered counts and offers a clear action when a nonempty collection has no matches.
 * Renders nothing for an empty source or a whitespace-only query; layout owns source-empty content.
 * @param label - Plural result label.
 * @param query - Current filter text; whitespace-only text is unfiltered.
 * @param setQuery - Clears the query through the shared controller.
 * @param count - Total matching items.
 * @param total - Source item count before filtering.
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
