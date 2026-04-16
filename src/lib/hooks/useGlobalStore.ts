import { create } from "zustand"
import { SideDrawerLocation } from "../../global/types"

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
  currentAppName: string | undefined
  setCurrentAppName: (appName: string) => void
  sidebarExpanded: boolean
  setSidebarExpanded: (expanded: boolean) => void
  activeHeaderPanel: string | undefined
  setActiveHeaderPanel: (panel: string | undefined) => void
  activeLeftPanel: string | undefined
  setActiveLeftPanel: (panel: string | undefined) => void
  activeRightPanel: string | undefined
  setActiveRightPanel: (panel: string | undefined) => void
  pinnedPanel: Record<SideDrawerLocation, string | undefined>
  setPinnedPanel: (region: SideDrawerLocation, name: string | undefined) => void
}

export const useGlobalStore = create<GlobalStore>((set) => ({
  // User Info
  currentUser: { name: "", email: "" },
  setCurrentUser: (userInfo: UserInfo) => set(() => ({ currentUser: userInfo })),
  // App Info
  currentAppName: undefined,
  setCurrentAppName: (appName: string) => set(() => ({currentAppName: appName})),
  // AppLayout Sidebar
  sidebarExpanded: false,
  setSidebarExpanded: (expanded: boolean) => set(() => ({ sidebarExpanded: expanded })),
  // Header Panel
  activeHeaderPanel: undefined,
  setActiveHeaderPanel: (panel: string | undefined) => {
    console.log("Setting active header panel to:", panel)
    set(() => ({ activeHeaderPanel: panel }))
  },
  // Left Panel
  activeLeftPanel: undefined,
  setActiveLeftPanel: (panel: string | undefined) => {
    console.log("Setting active left panel to:", panel)
    set(() => ({ activeLeftPanel: panel }))
  },
  // Right Panel
  activeRightPanel: undefined,
  setActiveRightPanel: (panel: string | undefined) => {
    console.log("Setting active right panel to:", panel)
    set(() => ({ activeRightPanel: panel }))
  },

  pinnedPanel: {
    header: undefined,
    left: undefined,
    right: undefined,
  },

  setPinnedPanel: (region, name) => set((state) => ({ pinnedPanel: { ...state.pinnedPanel, [region]: name } })),
}))
