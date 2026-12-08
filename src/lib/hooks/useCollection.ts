import { useMemo, useState } from "react"
import { CollectionAccessors, CollectionDensity, CollectionSort, CollectionView, compareCollectionItems, matchesCollectionItem } from "../utils/collection"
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
  batchSize?: number
  groupings?: CollectionGrouping<T>[]
  defaultGroupBy?: string
}

export type CollectionState = {
  query: string
  sort: CollectionSort
  view: CollectionView
  density: CollectionDensity
  groupBy: string
}

type CollectionBrowsingState = Pick<CollectionState, "query" | "sort"> & { revealed: number }
type CollectionDefaults = Pick<CollectionState, "view" | "density" | "groupBy">

export type CollectionController<T> = CollectionState & {
  availableViews: readonly CollectionView[]
  availableDensities: readonly CollectionDensity[]
  label: string
  items: T[]
  filteredItems: T[]
  total: number
  count: number
  remaining: number
  setQuery: (query: string) => void
  setSort: (sort: CollectionSort) => void
  setView: (view: CollectionView) => void
  setDensity: (density: CollectionDensity) => void
  showMore: () => void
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
 * Filters, groups and sorts the full collection, then reveals it progressively: the first batch
 * of matches is returned, and showMore reveals one more batch at a time, so large collections
 * do not mount every item up front.
 * Query, sort and the number of revealed items are local to this hook and reset on unmount.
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
 * @param options.defaultDensity - Item density used until the user saves a preference; defaults to regular. View and density changes keep the revealed items.
 * @param options.batchSize - Positive number of matching items shown initially and added by each showMore; defaults to 100.
 * @param options.groupings - Selectable grouping schemes with unique values and display labels.
 * "none" is reserved for the flat collection. Each scheme declares groups with unique string keys
 * and labels in display order, plus getGroupKey to classify each matching item once.
 * Label sorting applies within groups; reversing it never reverses group order.
 * getGroupKey must return a declared key. Unknown keys and duplicate group keys throw configuration
 * errors. Declare a catch-all group explicitly when the domain needs one.
 * @param options.defaultGroupBy - Grouping used until the user saves a choice for this label, including "none";
 * defaults to "none". Unknown values are ignored, and a saved grouping that is no longer offered falls back to this default.
 * @returns Shared controller containing the revealed items, all filtered/ordered items, counts,
 * state and setters. items holds the revealed matches, count every match and remaining the matches
 * not yet revealed; showMore reveals the next batch and does nothing when none remain.
 * groups contains only nonempty partitions of the revealed items, or undefined when grouping is off.
 * Each group's count covers all matching items in that group, revealed or not. A group is revealed
 * in display order and may be partly shown; its key and label remain stable. getKey reuses getId for rendering.
 * Query, sort and grouping changes return to the first batch. Data changes keep the revealed number,
 * so newly matching items appear within it.
 * matches and compare expose filtering and label sorting for custom renderers; compare does not group.
 */
export function useCollection<T>({
  label,
  items,
  availableViews = ["grid", "list"],
  availableDensities = ["regular", "compact"],
  defaultView = "grid",
  defaultDensity = "regular",
  batchSize = 100,
  groupings = [],
  defaultGroupBy = "none",
  ...accessors
}: CollectionOptions<T>): CollectionController<T> {
  const [state, setState] = useState<CollectionBrowsingState>({ query: "", sort: "asc", revealed: batchSize })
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
  const revealed = Math.min(state.revealed, filteredItems.length)
  const groups = allGroups?.reduce<{ offset: number; visible: CollectionGroup<T>[] }>(
    ({ offset, visible }, group) => {
      const groupItems = group.items.slice(0, Math.max(0, revealed - offset))
      if (groupItems.length) visible.push({ ...group, items: groupItems })
      return { offset: offset + group.items.length, visible }
    },
    { offset: 0, visible: [] },
  ).visible

  return {
    query: state.query,
    sort: state.sort,
    view,
    density,
    availableViews,
    availableDensities,
    label,
    groupBy,
    groupings,
    groups,
    getKey: getId,
    items: filteredItems.slice(0, revealed),
    filteredItems,
    total: items.length,
    count: filteredItems.length,
    remaining: filteredItems.length - revealed,
    setQuery: (query: string) => setState((current) => ({ ...current, query, revealed: batchSize })),
    setSort: (sort: CollectionSort) => setState((current) => ({ ...current, sort, revealed: batchSize })),
    setGroupBy: (next: string) => {
      const groupBy = groupings.some((group) => group.value === next) ? next : "none"
      setPreferences((current) => ({ ...current, defaultGroupings: { ...current.defaultGroupings, [label]: groupBy } }))
      setState((current) => ({ ...current, revealed: batchSize }))
    },
    setView: (next: CollectionView) => {
      if (availableViews.includes(next)) setPreferences((current) => ({ ...current, defaultView: next }))
    },
    setDensity: (next: CollectionDensity) => {
      if (availableDensities.includes(next)) setPreferences((current) => ({ ...current, defaultDensity: next }))
    },
    // Counts from what is shown now, so a list that shrank and grew again still gains a full batch.
    showMore: () =>
      setState((current) =>
        current.revealed < filteredItems.length ? { ...current, revealed: Math.min(current.revealed, filteredItems.length) + batchSize } : current,
      ),
    matches: (item: T) => matchesCollectionItem(item, state.query, accessors),
    compare: (a: T, b: T) => compareCollectionItems(a, b, accessors, state.sort),
  }
}
