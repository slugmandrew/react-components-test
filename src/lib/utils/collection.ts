export type CollectionDensity = "compact" | "regular"
export type CollectionView = "grid" | "list"
export type CollectionSort = "asc" | "desc"
export type CollectionAccessors<T> = {
  getLabel: (item: T) => string
  getId: (item: T) => string
  getSearchText?: (item: T) => string[]
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

/**
 * Compares human-readable labels naturally and case-insensitively in the requested direction.
 * Equal labels always use ascending identifiers as a deterministic tie-breaker.
 * @param a - First item.
 * @param b - Second item.
 * @param accessors - Label and stable identifier readers.
 * @param sort - Label sort direction.
 * @returns Negative when a precedes b, positive when b precedes a, or zero when both compare equally.
 */
export function compareCollectionItems<T>(a: T, b: T, accessors: CollectionAccessors<T>, sort: CollectionSort): number {
  const order = collator.compare(accessors.getLabel(a), accessors.getLabel(b))
  return (sort === "desc" ? -order : order) || accessors.getId(a).localeCompare(accessors.getId(b))
}

/**
 * Matches a trimmed, case-insensitive substring against label, identifier and optional search text.
 * @param item - Item to inspect.
 * @param query - Filter text; empty or whitespace-only queries match every item.
 * @param accessors - Readers supplying the searchable strings.
 * @returns Whether any searchable string contains the query.
 */
export function matchesCollectionItem<T>(item: T, query: string, accessors: CollectionAccessors<T>): boolean {
  const needle = query.trim().toLocaleLowerCase()
  return [accessors.getLabel(item), accessors.getId(item), ...(accessors.getSearchText?.(item) ?? [])].some((text) => text.toLocaleLowerCase().includes(needle))
}

/**
 * Filters and sorts a tree without mutating its entries, retaining ancestors of matching descendants.
 * A matching parent does not automatically retain nonmatching children.
 * @param entries - Root nodes, each exposing a children array.
 * @param matches - Predicate applied to each node.
 * @param compare - Comparator applied independently at each retained sibling level.
 * @returns New nodes with filtered children, preserving each retained node's other properties.
 */
export function filterCollectionTree<T extends { children: T[] }>(entries: T[], matches: (entry: T) => boolean, compare: (a: T, b: T) => number): T[] {
  return entries
    .flatMap((entry) => {
      const children = filterCollectionTree(entry.children, matches, compare)
      return matches(entry) || children.length ? [{ ...entry, children }] : []
    })
    .sort(compare)
}

/**
 * Bounds a requested page to the available range, using page one for an empty collection.
 * @param page - Requested one-based page number.
 * @param count - Number of filtered items.
 * @param pageSize - Positive number of items per page.
 * @returns A page between one and the last available page.
 */
export function clampCollectionPage(page: number, count: number, pageSize: number): number {
  return Math.max(1, Math.min(page, Math.max(1, Math.ceil(count / pageSize))))
}

/** Accessors for named entities: display label for sorting, internal name for identity and filtering. */
export const namedCollection = {
  getLabel: (item: { label: string }): string => item.label,
  getId: (item: { name: string }): string => item.name,
}

/** Accessors for users: sort by username and match either username or full name. */
export const userCollection = {
  getLabel: (item: { username: string }): string => item.username,
  getId: (item: { username: string }): string => item.username,
  getSearchText: (item: { username: string; fullName?: string }): string[] => [item.fullName ?? ""],
}
