import { useLayoutEffect } from "react"
import { useGlobalStore } from "./useGlobalStore"

/**
 * Closes active left and right drawers on mount and when navigation changes.
 * Top and pinned drawers are preserved. Applications own dirty-navigation guards.
 *
 * @param navigationKey The current navigation identity, such as a route pathname
 */
export function useCloseSideDrawer(navigationKey: string): void {
  useLayoutEffect(() => {
    const store = useGlobalStore.getState()
    store.setActiveRightPanel(undefined)
    store.setActiveLeftPanel(undefined)
  }, [navigationKey])
}
