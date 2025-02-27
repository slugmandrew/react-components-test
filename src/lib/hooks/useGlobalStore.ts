import { create } from "zustand"

type UserInfo = {
  name: string
  email: string
}

/**
 * Global store for managing global application state.
 *
 * @param currentUser The current user's basic information.
 * @param setCurrentUser Function to set the current user.
 * @param sidebarExpanded The current "expanded" state of the AppLayout Sidebar.
 * @param setSidebarExpanded Function to set the expanded state of the AppLayout Sidebar.
 * @param activeSidePanel The currently active side panel. This system ensures only one side panel is open at a time.
 * @param setActiveSidePanel Function to set the active side panel.
 */
type GlobalStore = {
  currentUser: UserInfo
  setCurrentUser: (userInfo: UserInfo) => void
  sidebarExpanded: boolean
  setSidebarExpanded: (expanded: boolean) => void
  activeSidePanel: string | undefined
  setActiveSidePanel: (panel: string | undefined) => void
}

export const useGlobalStore = create<GlobalStore>((set) => ({
  // User Info
  currentUser: { name: "", email: "" },
  setCurrentUser: (userInfo: UserInfo) => set(() => ({ currentUser: userInfo })),
  // AppLayout Sidebar
  sidebarExpanded: false,
  setSidebarExpanded: (expanded: boolean) => set(() => ({ sidebarExpanded: expanded })),
  // Side Panel
  activeSidePanel: undefined,
  setActiveSidePanel: (panel: string | undefined) => {
    console.log("Setting active side panel to:", panel)
    set(() => ({ activeSidePanel: panel }))
  },
}))
