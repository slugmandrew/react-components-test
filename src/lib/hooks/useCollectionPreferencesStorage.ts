import { readLocalStorageValue, useLocalStorage } from "@mantine/hooks"
import { CollectionDensity, CollectionView } from "../utils/collection"

/**
 * Collection presentation preferences shared by every collection in the application.
 * View and density are global; grouping is remembered per collection label.
 */
export type CollectionPreferences = {
  defaultView?: CollectionView
  defaultDensity?: CollectionDensity
  defaultGroupings?: Record<string, string>
}

export const COLLECTION_PREFERENCES_STORAGE_KEY = "lasernet-collection-preferences"

const noPreferences: CollectionPreferences = {}
// Storage can hold a JSON null, which Mantine returns as-is; it is treated as no saved preferences.
const storage = { key: COLLECTION_PREFERENCES_STORAGE_KEY, defaultValue: noPreferences as CollectionPreferences | null }

/**
 * Hook to store collection view, density and grouping preferences in local storage.
 * This is the single place preferences are read and written, so the backing store can be replaced later.
 * The stored value is read synchronously on mount to avoid rendering the default view first.
 *
 * @returns The current preferences and an updater. The updater receives the latest stored preferences
 * rather than this render's copy, so several changes in one event, or a change made in another tab,
 * are merged instead of overwritten. A stored null reads as no preferences and is replaced by the next change.
 */
export const useCollectionPreferencesStorage = () => {
  const [preferences, setPreferences] = useLocalStorage({ ...storage, getInitialValueInEffect: false })
  const updatePreferences = (update: (current: CollectionPreferences) => CollectionPreferences) =>
    setPreferences(update(readLocalStorageValue(storage) ?? noPreferences))
  return [preferences ?? noPreferences, updatePreferences] as const
}
