import { useGlobalStore } from "./useGlobalStore"
import { SideDrawerLocation } from "../../global/types"
import { useCallback, useEffect, useMemo } from "react"
import { useFocusReturn } from "@mantine/hooks"

/**
 * Convenience hook for using the global store to manage side panels.
 *
 * Usage: `const { opened, toggle, close } = useSideDrawer("my-drawer", "right")`
 *
 * @param name The name of the side panel.
 * @param region The region of the side panel. Can be "header", "left", or "right".
 */
export const useSideDrawer = (name: string, region: SideDrawerLocation) => {
  const store = useGlobalStore()

  const opened = useMemo(() => {
    const activePanel = {
      header: store.activeHeaderPanel,
      left: store.activeLeftPanel,
      right: store.activeRightPanel,
    }[region]

    return activePanel === name || store.pinnedPanel[region] === name
  }, [region, store.pinnedPanel, store.activeHeaderPanel, store.activeLeftPanel, store.activeRightPanel])

  const setActivePanel = useCallback<(panel: string | undefined) => void>(
    (panel) => {
      const setter = {
        header: store.setActiveHeaderPanel,
        left: store.setActiveLeftPanel,
        right: store.setActiveRightPanel,
      }[region]

      setter(panel)
    },
    [region, store.setActiveHeaderPanel, store.setActiveLeftPanel, store.setActiveRightPanel],
  )

  const pinned = useMemo(() => store.pinnedPanel[region] === name, [store.pinnedPanel, name])

  const open = useCallback(() => {
    setActivePanel(name)
  }, [setActivePanel])

  const toggle = useCallback(() => {
    if (opened && !pinned) {
      setActivePanel(undefined)
    } else {
      setActivePanel(name)
    }
  }, [opened, pinned, setActivePanel])

  // Used in tandem with the FocusTrap that wraps SideDrawer component to ensure focus is returned when drawer closes
  // shouldReturnFocus is true by default, setting it explicitly for clarity, however
  const returnFocus = useFocusReturn({
    opened: opened,
    shouldReturnFocus: true,
  })

  const close = useCallback(() => {
    if (!pinned) {
      setActivePanel(undefined)
      returnFocus()
      console.log("close function called, returning focus")
    }
  }, [pinned, setActivePanel])

  const pin = useCallback(() => store.setPinnedPanel(region, name), [store.setPinnedPanel, region, name])

  const unpin = useCallback(() => {
    if (store.pinnedPanel[region] === name) {
      store.setPinnedPanel(region, undefined)
    }
  }, [store.pinnedPanel, store.setPinnedPanel, region, name])

  return {
    opened,
    pinned,
    open,
    toggle,
    close,
    pin,
    unpin,
  }
}
