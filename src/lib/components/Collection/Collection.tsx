import { Group, Pagination, Stack, Text } from "@mantine/core"
import { CollectionFilter, CollectionDisplayOptions, CollectionFeedback } from "./CollectionControls"
import { CollectionController, CollectionOptions, useCollection } from "../../hooks/useCollection"
import { FC, ReactElement, ReactNode } from "react"
import { CollectionView } from "../../utils/collection"
import classes from "./Collection.module.css"

export type CollectionToolbarProps<T> = {
  collection: CollectionController<T>
  sortLabel?: string
  views?: boolean
  sortControl?: ReactNode
  filterInHeader?: boolean
  children?: ReactNode
}

export type CollectionPaginationProps<T> = { collection: CollectionController<T> }

export type CollectionLayoutProps = { view: CollectionView; children: ReactNode }

export type CollectionProps<T> = CollectionOptions<T> & {
  sortLabel?: string
  views?: boolean
  children: (items: T[], view: CollectionView) => ReactNode
}

/**
 * Combines filtering, display options and result feedback for one collection controller.
 * @param props.collection - Shared state and accessible label from useCollection.
 * @param props.sortLabel - Sorted field label; defaults to "Label".
 * @param props.views - Shows grid/list controls when true (the default).
 * @param props.sortControl - Optional replacement sort control forwarded to CollectionDisplayOptions.
 * @param props.filterInHeader - Hides this filter when the page renders CollectionFilter in its header
 * using the same controller. Defaults to false.
 * @param props.children - Additional display options rendered inside the popover.
 */
export const CollectionToolbar = <T,>({
  collection,
  sortLabel = "Label",
  views = true,
  sortControl,
  filterInHeader = false,
  children,
}: CollectionToolbarProps<T>): ReactElement => {
  return (
    <Stack gap="xs" className={classes.controls}>
      <div className={classes.toolbar} role="group" aria-label={`${collection.label} controls`}>
        {!filterInHeader && <CollectionFilter collection={collection} />}
        <div className={classes.presentation}>
          <CollectionDisplayOptions collection={collection} sortLabel={sortLabel} views={views} sortControl={sortControl}>
            {children}
          </CollectionDisplayOptions>
        </div>
      </div>
      <CollectionFeedback collection={collection} />
    </Stack>
  )
}

/**
 * Lays out collection content as a responsive card grid or a single column of rows.
 * @param props.view - Layout mode; item rendering remains the caller's responsibility.
 * @param props.children - Cards or rows for the visible items.
 */
export const CollectionLayout: FC<CollectionLayoutProps> = ({ view, children }) => {
  return (
    <div className={classes.layout} data-view={view}>
      {children}
    </div>
  )
}

/**
 * Shows the visible item range and page selector only when pagination spans multiple pages.
 * @param props.collection - Controller supplying the clamped page, page size, counts and page setter.
 */
export const CollectionPagination = <T,>({ collection }: CollectionPaginationProps<T>): ReactElement | null => {
  if (!collection.pageSize || collection.pages < 2) return null
  return (
    <Group justify="space-between" mt="md">
      <Text size="sm" c="dimmed">
        Showing {(collection.page - 1) * collection.pageSize + 1}–{Math.min(collection.page * collection.pageSize, collection.count)} of {collection.count}
      </Text>
      <Pagination size="md" gap={4} siblings={0} value={collection.page} total={collection.pages} onChange={collection.setPage} aria-label="Collection pages" />
    </Group>
  )
}

/**
 * Composable collection shell with filtering, display controls, layout and pagination.
 * Entity forms and selection continue to be owned by the caller.
 * @param props - Collection identity, label, data, accessors and defaults described by useCollection.
 * @param props.sortLabel - Sorted field label; defaults to "Label".
 * @param props.views - Shows view controls by default. When false, renders defaultView or list
 * regardless of the saved view preference.
 * @param props.children - Renders the current page of items with the effective view.
 * @see useCollection
 */
export const Collection = <T,>({ sortLabel, pageSize, views = true, children, ...options }: CollectionProps<T>): ReactElement => {
  const collection = useCollection({ ...options, pageSize })
  const view = views ? collection.view : (options.defaultView ?? "list")
  return (
    <Stack>
      <CollectionToolbar collection={collection} sortLabel={sortLabel} views={views} />
      <CollectionLayout view={view}>{children(collection.items, view)}</CollectionLayout>
      <CollectionPagination collection={collection} />
    </Stack>
  )
}
