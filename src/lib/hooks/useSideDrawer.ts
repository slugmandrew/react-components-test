import { useGlobalStore } from "./useGlobalStore"
import { SideDrawerLocation } from "../../global/types"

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

  const activePanel = {
    header: store.activeHeaderPanel,
    left: store.activeLeftPanel,
    right: store.activeRightPanel,
  }[region]

  const setActivePanel = {
    header: store.setActiveHeaderPanel,
    left: store.setActiveLeftPanel,
    right: store.setActiveRightPanel,
  }[region]

  const opened = activePanel === name || store.pinnedPanel[region] === name
  const pinned = store.pinnedPanel[region] === name

  const open = () => {
    setActivePanel(name)
  }

  const toggle = () => {
    if (opened && !pinned) {
      setActivePanel(undefined)
    } else {
      setActivePanel(name)
    }
  }

  const close = () => {
    if (!pinned) {
      setActivePanel(undefined)
    }
  }

  const pin = () => store.setPinnedPanel(region, name)

  const unpin = () => {
    if (store.pinnedPanel[region] === name) {
      store.setPinnedPanel(region, undefined)
    }
  }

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
