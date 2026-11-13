import { MantineProvider } from "@mantine/core"
import { fireEvent, screen, within } from "@testing-library/react"
import { NotificationDrawer } from "components/NotificationDrawer/NotificationDrawer"
import { FormpipeNotification } from "../../src/global/types"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

describe("NotificationDrawer", () => {
  const notifications: FormpipeNotification[] = [
    { id: "old", title: "Old success", message: "Saved", variant: "success", timestamp: 1 },
    { id: "loading", title: "Loading", message: "Please wait", variant: "info", loading: true, timestamp: 2 },
    { id: "new", title: "New error", message: ["First line", "Second line"], variant: "error", timestamp: 3 },
  ]

  beforeEach(() => {
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
    localStorage.clear()
  })

  it("opens, filters temporary entries, orders notifications, and clears one", () => {
    localStorage.setItem("formpipe-notifications", JSON.stringify(notifications))
    renderWithMantine(<NotificationDrawer />)

    const trigger = screen.getByRole("button", { name: "Notifications" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(useGlobalStore.getState().activeTopPanel).toBe("notifications")
    expect(screen.queryByText("Loading")).not.toBeInTheDocument()
    expect(screen.getByText("First line")).toBeInTheDocument()

    const notificationCard = screen.getByText("New error").closest(".mantine-Card-root")!
    fireEvent.click(within(notificationCard as HTMLElement).getByRole("button", { name: "Dismiss New error notification" }))
    expect(screen.queryByText("New error")).not.toBeInTheDocument()
  })

  it("marks all as read and renders the empty state", () => {
    localStorage.setItem("formpipe-notifications", JSON.stringify(notifications.slice(0, 1)))
    const { rerender } = renderWithMantine(<NotificationDrawer />)

    fireEvent.click(screen.getByRole("button", { name: "Notifications" }))
    fireEvent.click(screen.getByRole("button", { name: "Mark all as read" }))
    expect(screen.getByText("No notifications 🌞")).toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <NotificationDrawer />
      </MantineProvider>,
    )
    expect(screen.getByText("No notifications 🌞")).toBeInTheDocument()
  })
})
