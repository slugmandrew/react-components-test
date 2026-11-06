import { useEffect, useMemo, useState } from "react"
import { clampCollectionPage, CollectionAccessors, CollectionSort, CollectionView, compareCollectionItems, matchesCollectionItem } from "../utils/collection"

export type CollectionGrouping<T> = {
  value: string
  label: string
  getGroupOrder: (item: T) => number
}

export type CollectionOptions<T> = CollectionAccessors<T> & {
  label: string
  items: T[]
  defaultView?: CollectionView
  pageSize?: number
  getGroupOrder?: (item: T) => number
  groupings?: CollectionGrouping<T>[]
  defaultGroupBy?: string
}

export type CollectionState = { query: string; sort: CollectionSort; view: CollectionView; page: number; groupBy: string }

export type CollectionController<T> = CollectionState & {
  label: string
  pageSize?: number
  items: T[]
  filteredItems: T[]
  total: number
  count: number
  pages: number
  setQuery: (query: string) => void
  setSort: (sort: CollectionSort) => void
  setView: (view: CollectionView) => void
  setPage: (page: number) => void
  groupings: CollectionGrouping<T>[]
  setGroupBy: (groupBy: string) => void
  matches: (item: T) => boolean
  compare: (a: T, b: T) => number
}

/**
 * Single state owner for one collection surface. Pass this returned controller to every
 * control and renderer; do not call the hook again for a detached header or popover.
 * The page supplies grouping semantics; this hook filters, orders and then paginates.
 * All state is local to this hook and resets on unmount. Defaults are read only on mount.
 * Changing the data or label does not create a new collection; remount the page to reset it.
 *
 * @param options - Collection label, data, accessors and presentation defaults.
 * @param options.label - Plural display label shared by filters, controls and result feedback.
 * @param options.items - Source items; filtering and sorting do not mutate this array.
 * @param options.getLabel - Human-readable label used for natural, case-insensitive sorting and filtering.
 * @param options.getId - Stable identifier used for filtering and ascending sort tie-breaking.
 * @param options.getSearchText - Optional additional searchable strings.
 * @param options.defaultView - Initial view; defaults to grid.
 * @param options.pageSize - Positive page size; omit to return every matching item.
 * @param options.getGroupOrder - Fixed group order used only when no selectable groupings are supplied.
 * @param options.groupings - Selectable groups, each with a stable value, display label and numeric
 * getGroupOrder callback. Lower numbers come first regardless of sort direction. "none" is reserved.
 * @param options.defaultGroupBy - Initial grouping value; defaults to "none". Unknown values are ignored.
 * @returns Shared controller containing the label, current page items, all filtered items, counts,
 * state and setters. Query, sort and grouping changes reset the page; data changes clamp it.
 * Empty data also commits page one, including during asynchronous refreshes. Keep the previous
 * items while loading if the current page should survive a refresh.
 * matches and compare expose filtering and label sorting for custom renderers; compare does not group.
 */
export function useCollection<T>({
  label,
  items,
  defaultView = "grid",
  pageSize,
  getGroupOrder,
  groupings = [],
  defaultGroupBy = "none",
  ...accessors
}: CollectionOptions<T>): CollectionController<T> {
  const [state, setState] = useState<CollectionState>({
    query: "",
    sort: "asc",
    view: defaultView,
    page: 1,
    groupBy: defaultGroupBy,
  })
  const groupBy = groupings.some((group) => group.value === state.groupBy) ? state.groupBy : "none"
  const groupOrder = groupings.length ? groupings.find((group) => group.value === groupBy)?.getGroupOrder : getGroupOrder
  const { getLabel, getId, getSearchText } = accessors
  const filteredItems = useMemo(() => {
    const fields = { getLabel, getId, getSearchText }
    return items
      .filter((item) => matchesCollectionItem(item, state.query, fields))
      .sort((a, b) => (groupOrder ? groupOrder(a) - groupOrder(b) : 0) || compareCollectionItems(a, b, fields, state.sort))
  }, [items, state.query, state.sort, getLabel, getId, getSearchText, groupOrder])
  const page = pageSize ? clampCollectionPage(state.page, filteredItems.length, pageSize) : 1

  useEffect(() => {
    if (state.page !== page) setState((current) => ({ ...current, page }))
  }, [page, state.page, setState])

  return {
    ...state,
    label,
    groupBy,
    groupings,
    page,
    pageSize,
    items: pageSize ? filteredItems.slice((page - 1) * pageSize, page * pageSize) : filteredItems,
    filteredItems,
    total: items.length,
    count: filteredItems.length,
    pages: pageSize ? Math.ceil(filteredItems.length / pageSize) : 1,
    setQuery: (query: string) => setState((current) => ({ ...current, query, page: 1 })),
    setSort: (sort: CollectionSort) => setState((current) => ({ ...current, sort, page: 1 })),
    setGroupBy: (next: string) => setState((current) => ({ ...current, groupBy: groupings.some((group) => group.value === next) ? next : "none", page: 1 })),
    setView: (view: CollectionView) => setState((current) => ({ ...current, view })),
    setPage: (next: number) => setState((current) => ({ ...current, page: pageSize ? clampCollectionPage(next, filteredItems.length, pageSize) : 1 })),
    matches: (item: T) => matchesCollectionItem(item, state.query, accessors),
    compare: (a: T, b: T) => compareCollectionItems(a, b, accessors, state.sort),
  }
}
