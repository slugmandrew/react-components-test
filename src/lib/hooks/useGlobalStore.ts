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
 * @param activeSidePanel The currently active side panel. This system ensures only one side panel is open at a time.
 * @param setActiveSidePanel Function to set the active side panel.
 */
type GlobalStore = {
  currentUser: UserInfo
  setCurrentUser: (userInfo: UserInfo) => void
  activeSidePanel: string
  setActiveSidePanel: (panel: string) => void
}

export const useGlobalStore = create<GlobalStore>((set) => ({
  // User Info
  currentUser: { name: "", email: "" },
  setCurrentUser: (userInfo: UserInfo) => set(() => ({ currentUser: userInfo })),
  // Side Panel
  activeSidePanel: "none",
  setActiveSidePanel: (panel: string) => set(() => ({ activeSidePanel: panel })),
}))
