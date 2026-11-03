import { createContext, FC, ReactNode, useMemo } from "react"
import { CollectionSort, CollectionView } from "../../utils/collection"

export type CollectionState = { query: string; sort: CollectionSort; view: CollectionView; page: number; groupBy: string }
export type CollectionSession = { scope: string; states: Map<string, CollectionState> }
export const CollectionSessionContext = createContext<CollectionSession | null>(null)

export type CollectionPreferencesProps = { username: string; applicationId?: string; children: ReactNode }

/**
 * Scopes collection browsing state to a user, application identifier and origin.
 * Changing username or applicationId creates a fresh session and remounts children, preventing cross-user state leakage.
 * useCollection keeps query/page in this session and persists display preferences to localStorage.
 * @param props.username - Authenticated user's stable identifier.
 * @param props.applicationId - Storage namespace for applications sharing an origin; defaults to "default".
 * @param props.children - Collection consumers sharing the user's browsing session.
 */
export const CollectionPreferences: FC<CollectionPreferencesProps> = ({ username, applicationId = "default", children }) => {
  const session = useMemo(
    () => ({
      scope: JSON.stringify([window.location.origin, applicationId, username]),
      states: new Map<string, CollectionState>(),
    }),
    [username, applicationId],
  )
  return (
    <CollectionSessionContext.Provider key={session.scope} value={session}>
      {children}
    </CollectionSessionContext.Provider>
  )
}

/**
 * Reads and validates saved presentation preferences, falling back safely for malformed data or unavailable storage.
 * @param key - User-scoped localStorage key.
 * @param defaultView - Fallback when no valid saved view exists.
 * @param defaultGroupBy - Fallback grouping, including for preferences saved before grouping existed; defaults to "none".
 * @returns Sort, view and grouping preferences; supported grouping values are validated by useCollection.
 */
export function readCollectionPreference(
  key: string,
  defaultView: CollectionView,
  defaultGroupBy = "none",
): Pick<CollectionState, "sort" | "view" | "groupBy"> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null")
    if (typeof value === "object" && value !== null && "sort" in value && "view" in value) {
      return {
        sort: value.sort === "desc" ? "desc" : "asc",
        groupBy: "groupBy" in value && typeof value.groupBy === "string" ? value.groupBy : defaultGroupBy,
        view: value.view === "grid" || value.view === "list" ? value.view : defaultView,
      }
    }
  } catch {
    /* Unavailable storage must not prevent collection browsing. */
  }
  return { sort: "asc", view: defaultView, groupBy: defaultGroupBy }
}
