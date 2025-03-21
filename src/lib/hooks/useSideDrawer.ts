import { useGlobalStore } from "./useGlobalStore"

/**
 * Convenience hook for using the global store to manage side panels.
 *
 * Usage: `const { opened, toggle, close } = useSideDrawer("my-drawer")`
 *
 * @param name The name of the side panel.
 */
export const useSideDrawer = (name: string) => {
  const { activeSidePanel, setActiveSidePanel } = useGlobalStore()
  const opened = activeSidePanel === name
  const toggle = () => setActiveSidePanel(opened ? undefined : name)
  const close = () => setActiveSidePanel(undefined)

  return { opened, toggle, close }
}
