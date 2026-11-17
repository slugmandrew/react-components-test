import { FC } from "react"
import { Burger } from "@mantine/core"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { useShallow } from "zustand/react/shallow"

/**
 * Header Burger Button component used as part of the mobile Header for expanding/collapsing sidebar
 */
export const HeaderBurgerButton: FC = () => {
  const [sidebarExpanded, setSidebarExpanded] = useGlobalStore(useShallow((state) => [state.sidebarExpanded, state.setSidebarExpanded]))

  return (
    <Burger
      opened={sidebarExpanded}
      aria-label={sidebarExpanded ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={sidebarExpanded}
      onClick={() => setSidebarExpanded(!sidebarExpanded)}
      size="sm"
      hiddenFrom="md"
    />
  )
}
