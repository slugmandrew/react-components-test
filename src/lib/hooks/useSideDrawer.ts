import { useGlobalStore } from "./useGlobalStore"
import { SideDrawerType } from "global/types"

/**
 * Convenience hook for using the global store to manage side panels.
 *
 * Usage: `const { opened, toggle, close } = useSideDrawer("my-drawer", "right")`
 *
 * @param name The name of the side panel.
 * @param region The region of the side panel. Can be "header", "left", or "right".
 */
export const useSideDrawer = (name: string, region: SideDrawerType) => {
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

  const opened = activePanel === name
  const toggle = () => setActivePanel(opened ? undefined : name)
  const close = () => setActivePanel(undefined)

  return { opened, toggle, close }
}
