import { MantineProvider } from "@mantine/core"
import { Notifications, notifications, notificationsStore } from "@mantine/notifications"
import { act, renderHook, screen } from "@testing-library/react"
import { PropsWithChildren } from "react"
import { FormpipeNotification } from "../../src/global/types"
import { iconName, useToast } from "../../src/lib/hooks/useToast"

const notificationsWrapper = ({ children }: PropsWithChildren) => (
  <MantineProvider>
    <Notifications />
    {children}
  </MantineProvider>
)

const storedNotifications = (): FormpipeNotification[] => JSON.parse(localStorage.getItem("formpipe-notifications") ?? "[]")

describe("iconName", () => {
  it.each([
    ["info", "circle-info"],
    ["success", "check"],
    ["error", "triangle-exclamation"],
  ] as const)("maps %s notifications to the %s icon", (variant, expectedIcon) => {
    expect(iconName(variant)).toBe(expectedIcon)
  })
})

describe("useToast", () => {
  beforeEach(() => {
    localStorage.clear()
    notifications.clean()
  })

  afterEach(() => {
    act(() => notifications.clean())
  })

  it("shows and stores a completed notification with a default title", () => {
    const { result } = renderHook(() => useToast(), { wrapper: notificationsWrapper })

    act(() =>
      result.current.toast({
        id: "saved",
        message: "The document was saved",
        variant: "success",
        timestamp: 1_786_147_200_000,
      }),
    )

    expect(screen.getByText("Success")).toBeInTheDocument()
    expect(screen.getByText("The document was saved")).toBeInTheDocument()
    expect(storedNotifications()).toEqual([
      {
        id: "saved",
        title: "Success",
        message: "The document was saved",
        variant: "success",
        timestamp: 1_786_147_200_000,
      },
    ])
  })

  it("renders and stores each line of an error notification", () => {
    const { result } = renderHook(() => useToast(), { wrapper: notificationsWrapper })

    act(() =>
      result.current.toast({
        id: "validation-error",
        title: "Could not save",
        message: ["Name is required", "Email is invalid"],
        variant: "error",
        timestamp: 1_786_147_200_000,
      }),
    )

    expect(screen.getByText("Could not save")).toBeInTheDocument()
    expect(screen.getByText("Name is required")).toBeInTheDocument()
    expect(screen.getByText("Email is invalid")).toBeInTheDocument()
    expect(storedNotifications()).toHaveLength(1)
  })

  it("does not store loading or incomplete progress notifications", () => {
    const { result } = renderHook(() => useToast(), { wrapper: notificationsWrapper })

    act(() =>
      result.current.toast({
        id: "loading",
        title: "Exporting",
        message: "Preparing document",
        variant: "info",
        loading: true,
        timestamp: 1_786_147_200_000,
      }),
    )
    act(() =>
      result.current.toast({
        id: "progress",
        title: "Exporting",
        message: "Preparing document",
        variant: "info",
        progress: 50,
        timestamp: 1_786_147_200_000,
      }),
    )

    expect(screen.getAllByText("Exporting")).toHaveLength(2)
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50")
    expect(storedNotifications()).toEqual([])
    expect(notificationsStore.getState().notifications.find(({ id }) => id === "loading")?.autoClose).toBe(false)
    expect(notificationsStore.getState().notifications.find(({ id }) => id === "progress")?.autoClose).toBe(false)
  })

  it("updates a visible notification and replaces its stored history entry", () => {
    const { result } = renderHook(() => useToast(), { wrapper: notificationsWrapper })

    act(() =>
      result.current.toast({
        id: "export",
        title: "Export queued",
        message: "Waiting",
        variant: "info",
        timestamp: 1_786_147_200_000,
      }),
    )
    act(() =>
      result.current.toast({
        id: "export",
        title: "Export complete",
        message: "Ready to download",
        variant: "success",
        progress: 100,
        timestamp: 1_786_147_260_000,
      }),
    )

    expect(screen.queryByText("Export queued")).not.toBeInTheDocument()
    expect(screen.getByText("Export complete")).toBeInTheDocument()
    expect(screen.getByText("Ready to download")).toBeInTheDocument()
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100")
    expect(storedNotifications()).toEqual([
      {
        id: "export",
        title: "Export complete",
        message: "Ready to download",
        variant: "success",
        timestamp: 1_786_147_260_000,
      },
    ])
  })

  it("auto-closes completed success notifications but keeps errors persistent", () => {
    const { result } = renderHook(() => useToast(), { wrapper: notificationsWrapper })

    act(() =>
      result.current.toast({
        id: "success",
        title: "Saved",
        message: "Changes saved",
        variant: "success",
        timestamp: 1_786_147_200_000,
      }),
    )
    act(() =>
      result.current.toast({
        id: "error",
        title: "Save failed",
        message: "Try again",
        variant: "error",
        timestamp: 1_786_147_200_000,
      }),
    )

    const visibleNotifications = notificationsStore.getState().notifications
    expect(visibleNotifications.find(({ id }) => id === "success")?.autoClose).toBe(3000)
    expect(visibleNotifications.find(({ id }) => id === "error")?.autoClose).toBe(false)
  })
})
