import { useEffect, useMemo, useState } from "react"
import {
  clampCollectionPage,
  CollectionAccessors,
  CollectionDensity,
  CollectionSort,
  CollectionView,
  compareCollectionItems,
  matchesCollectionItem,
} from "../utils/collection"
import { useCollectionPreferencesStorage } from "./useCollectionPreferencesStorage"

export type CollectionGroupDefinition = {
  key: string
  label: string
}

export type CollectionGroup<T> = CollectionGroupDefinition & {
  items: T[]
  count: number
}

export type CollectionGrouping<T> = {
  value: string
  label: string
  groups: readonly CollectionGroupDefinition[]
  getGroupKey: (item: T) => string
}

export type CollectionOptions<T> = CollectionAccessors<T> & {
  label: string
  items: T[]
  availableViews?: readonly CollectionView[]
  availableDensities?: readonly CollectionDensity[]
  defaultView?: CollectionView
  defaultDensity?: CollectionDensity
  pageSize?: number
  groupings?: CollectionGrouping<T>[]
  defaultGroupBy?: string
}

export type CollectionState = {
  query: string
  sort: CollectionSort
  view: CollectionView
  density: CollectionDensity
  page: number
  groupBy: string
}

type CollectionBrowsingState = Pick<CollectionState, "query" | "sort" | "page">
type CollectionDefaults = Pick<CollectionState, "view" | "density" | "groupBy">

export type CollectionController<T> = CollectionState & {
  availableViews: readonly CollectionView[]
  availableDensities: readonly CollectionDensity[]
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
  setDensity: (density: CollectionDensity) => void
  setPage: (page: number) => void
  groupings: CollectionGrouping<T>[]
  groups: CollectionGroup<T>[] | undefined
  getKey: (item: T) => string
  setGroupBy: (groupBy: string) => void
  matches: (item: T) => boolean
  compare: (a: T, b: T) => number
}

/**
 * Single state owner for one collection surface. Pass this returned controller to every
 * control and renderer; do not call the hook again for a detached header or popover.
 * Filters, groups and sorts the full collection before selecting a global page.
 * Query, sort and page are local to this hook and reset on unmount.
 * View, density and grouping are user preferences saved to local storage, so they survive remounts
 * and reloads and stay in step across mounted collections and browser tabs. View and density are
 * one preference shared by every collection; grouping is remembered per collection label, so
 * collections sharing a label share a grouping preference. A saved preference takes precedence
 * over the matching default; restrict availableViews or availableDensities to force a presentation.
 * Defaults are read only on mount. Changing the data does not create a new collection.
 *
 * @param options - Collection label, data, accessors and presentation defaults.
 * @param options.label - Plural display label shared by filters, controls and result feedback.
 * @param options.items - Source items; filtering and sorting do not mutate this array.
 * @param options.getLabel - Human-readable label used for natural, case-insensitive sorting and filtering.
 * @param options.getId - Stable identifier used for filtering, ascending sort tie-breaking and layout keys.
 * @param options.getSearchText - Optional additional searchable strings.
 * @param options.availableViews - Allowed views; defaults to ["grid", "list"]. Must contain at least one choice.
 * @param options.availableDensities - Allowed densities; defaults to ["regular", "compact"]. Must contain at least one choice.
 * A single choice fixes that setting and hides its control. Unavailable setter requests are ignored.
 * If the saved value is unavailable, the default is used, falling back to the first allowed choice. Restrictions apply on every render;
 * the saved selection is used again if it becomes available.
 * @param options.defaultView - View used until the user saves a preference; defaults to grid, falling back to the first allowed view.
 * @param options.defaultDensity - Item density used until the user saves a preference; defaults to regular. Density changes retain the current page.
 * @param options.pageSize - Positive page size; omit to return every matching item.
 * @param options.groupings - Selectable grouping schemes with unique values and display labels.
 * "none" is reserved for the flat collection. Each scheme declares groups with unique string keys
 * and labels in display order, plus getGroupKey to classify each matching item once.
 * Label sorting applies within groups; reversing it never reverses group order.
 * getGroupKey must return a declared key. Unknown keys and duplicate group keys throw configuration
 * errors. Declare a catch-all group explicitly when the domain needs one.
 * @param options.defaultGroupBy - Grouping used until the user saves a choice for this label, including "none";
 * defaults to "none". Unknown values are ignored, and a saved grouping that is no longer offered falls back to this default.
 * @returns Shared controller containing current page items, all filtered/ordered items, counts,
 * state and setters. groups contains only nonempty partitions of the current page, or undefined
 * when grouping is off. Each group's count covers all matching items in that group across pages.
 * Groups may span pages; their keys and labels remain stable. getKey reuses getId for rendering.
 * Query, sort and grouping changes reset the page; data changes clamp it.
 * Empty data also commits page one, including during asynchronous refreshes. Keep the previous
 * items while loading if the current page should survive a refresh.
 * matches and compare expose filtering and label sorting for custom renderers; compare does not group.
 */
export function useCollection<T>({
  label,
  items,
  availableViews = ["grid", "list"],
  availableDensities = ["regular", "compact"],
  defaultView = "grid",
  defaultDensity = "regular",
  pageSize,
  groupings = [],
  defaultGroupBy = "none",
  ...accessors
}: CollectionOptions<T>): CollectionController<T> {
  const [state, setState] = useState<CollectionBrowsingState>({ query: "", sort: "asc", page: 1 })
  const [defaults] = useState<CollectionDefaults>({ view: defaultView, density: defaultDensity, groupBy: defaultGroupBy })
  const [preferences, setPreferences] = useCollectionPreferencesStorage()
  const firstView = availableViews[0]
  const firstDensity = availableDensities[0]
  if (!firstView || !firstDensity) throw new Error("Collection must allow at least one view and one density.")
  // A saved preference wins when this collection allows it, then the collection default, then the first allowed choice.
  const view = [preferences.defaultView, defaults.view].find((choice) => choice && availableViews.includes(choice)) ?? firstView
  const density = [preferences.defaultDensity, defaults.density].find((choice) => choice && availableDensities.includes(choice)) ?? firstDensity
  const isGroupingChoice = (value: unknown): value is string => value === "none" || groupings.some((group) => group.value === value)
  // Own-property lookup: labels are arbitrary strings and must not resolve to Object.prototype members.
  const savedGroupBy = preferences.defaultGroupings && Object.hasOwn(preferences.defaultGroupings, label) ? preferences.defaultGroupings[label] : undefined
  const preferredGroupBy = isGroupingChoice(savedGroupBy) ? savedGroupBy : defaults.groupBy
  const grouping = preferredGroupBy === "none" ? undefined : groupings.find((group) => group.value === preferredGroupBy)
  const groupBy = grouping?.value ?? "none"
  const { getLabel, getId, getSearchText } = accessors
  const { filteredItems, allGroups } = useMemo(() => {
    const fields = { getLabel, getId, getSearchText }
    const matchingItems = items
      .filter((item) => matchesCollectionItem(item, state.query, fields))
      .sort((a, b) => compareCollectionItems(a, b, fields, state.sort))
    if (!grouping) return { filteredItems: matchingItems, allGroups: undefined }

    const buckets = new Map<string, CollectionGroup<T>>()
    for (const definition of grouping.groups) {
      if (buckets.has(definition.key)) throw new Error("Collection group keys must be unique within a grouping.")
      buckets.set(definition.key, { ...definition, items: [], count: 0 })
    }
    for (const item of matchingItems) {
      const key = grouping.getGroupKey(item)
      const bucket = buckets.get(key)
      if (!bucket) throw new Error(`Unknown collection group key "${key}" in grouping "${grouping.value}". Declare the group or update getGroupKey.`)
      bucket.items.push(item)
      bucket.count += 1
    }
    const allGroups = [...buckets.values()].filter((group) => group.count > 0)
    return { filteredItems: allGroups.flatMap((group) => group.items), allGroups }
  }, [items, state.query, state.sort, getLabel, getId, getSearchText, grouping])
  const page = pageSize ? clampCollectionPage(state.page, filteredItems.length, pageSize) : 1
  const pageStart = pageSize ? (page - 1) * pageSize : 0
  const pageEnd = pageSize ? page * pageSize : filteredItems.length
  const groups = allGroups?.reduce<{ offset: number; visible: CollectionGroup<T>[] }>(
    ({ offset, visible }, group) => {
      const groupItems = group.items.slice(Math.max(0, pageStart - offset), Math.max(0, pageEnd - offset))
      if (groupItems.length) visible.push({ ...group, items: groupItems })
      return { offset: offset + group.items.length, visible }
    },
    { offset: 0, visible: [] },
  ).visible

  useEffect(() => {
    if (state.page !== page) setState((current) => ({ ...current, page }))
  }, [page, state.page, setState])

  return {
    ...state,
    view,
    density,
    availableViews,
    availableDensities,
    label,
    groupBy,
    groupings,
    groups,
    getKey: getId,
    page,
    pageSize,
    items: filteredItems.slice(pageStart, pageEnd),
    filteredItems,
    total: items.length,
    count: filteredItems.length,
    pages: pageSize ? Math.ceil(filteredItems.length / pageSize) : 1,
    setQuery: (query: string) => setState((current) => ({ ...current, query, page: 1 })),
    setSort: (sort: CollectionSort) => setState((current) => ({ ...current, sort, page: 1 })),
    setGroupBy: (next: string) => {
      const groupBy = groupings.some((group) => group.value === next) ? next : "none"
      setPreferences((current) => ({ ...current, defaultGroupings: { ...current.defaultGroupings, [label]: groupBy } }))
      setState((current) => ({ ...current, page: 1 }))
    },
    setView: (next: CollectionView) => {
      if (availableViews.includes(next)) setPreferences((current) => ({ ...current, defaultView: next }))
    },
    setDensity: (next: CollectionDensity) => {
      if (availableDensities.includes(next)) setPreferences((current) => ({ ...current, defaultDensity: next }))
    },
    setPage: (next: number) => setState((current) => ({ ...current, page: pageSize ? clampCollectionPage(next, filteredItems.length, pageSize) : 1 })),
    matches: (item: T) => matchesCollectionItem(item, state.query, accessors),
    compare: (a: T, b: T) => compareCollectionItems(a, b, accessors, state.sort),
  }
}
