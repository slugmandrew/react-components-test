import { MantineProvider } from "@mantine/core"
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react"
import { PropsWithChildren, useLayoutEffect } from "react"
import { SideDrawerLocation } from "../../src/global/types"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { useSideDrawer } from "../../src/lib/hooks/useSideDrawer"
import { useSideDrawerWithDirtyState } from "../../src/lib/hooks/useSideDrawerWithDirtyState"

const mantineWrapper = ({ children }: PropsWithChildren) => <MantineProvider>{children}</MantineProvider>

const activePanelFor = (region: SideDrawerLocation) => {
  const state = useGlobalStore.getState()
  return {
    top: state.activeTopPanel,
    left: state.activeLeftPanel,
    right: state.activeRightPanel,
  }[region]
}

describe("useSideDrawer", () => {
  beforeEach(() => {
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it.each(["top", "left", "right"] as const)("opens, toggles, and closes a drawer in the %s region", (region) => {
    const { result } = renderHook(() => useSideDrawer("details", region))

    expect(result.current.opened).toBe(false)
    expect(result.current.pinned).toBe(false)

    act(() => result.current.open())
    expect(result.current.opened).toBe(true)
    expect(activePanelFor(region)).toBe("details")

    act(() => result.current.toggle())
    expect(result.current.opened).toBe(false)
    expect(activePanelFor(region)).toBeUndefined()

    act(() => result.current.toggle())
    expect(result.current.opened).toBe(true)

    act(() => result.current.close())
    expect(result.current.opened).toBe(false)
    expect(activePanelFor(region)).toBeUndefined()
  })

  it("ignores close and toggle while pinned, then allows closing after it is unpinned", () => {
    const { result } = renderHook(() => useSideDrawer("details", "right"))

    act(() => result.current.pin())

    expect(result.current.opened).toBe(true)
    expect(result.current.pinned).toBe(true)
    expect(useGlobalStore.getState().pinnedPanel.right).toBe("details")

    act(() => result.current.close())
    act(() => result.current.toggle())

    expect(result.current.opened).toBe(true)
    expect(result.current.pinned).toBe(true)

    act(() => result.current.unpin())

    expect(result.current.opened).toBe(true)
    expect(result.current.pinned).toBe(false)
    expect(useGlobalStore.getState().pinnedPanel.right).toBeUndefined()

    act(() => result.current.close())

    expect(result.current.opened).toBe(false)
  })

  it("does not unpin a different drawer in the same region", () => {
    act(() => useGlobalStore.getState().setPinnedPanel("left", "navigation"))
    const { result } = renderHook(() => useSideDrawer("details", "left"))

    act(() => result.current.unpin())

    expect(useGlobalStore.getState().pinnedPanel.left).toBe("navigation")
    expect(result.current.pinned).toBe(false)
  })

  it("returns focus to the element active when a drawer opened", () => {
    const trigger = document.createElement("button")
    const drawerControl = document.createElement("button")
    document.body.append(trigger, drawerControl)
    const { result } = renderHook(() => useSideDrawer("details", "right"))

    trigger.focus()
    act(() => result.current.open())
    drawerControl.focus()
    act(() => result.current.close())

    expect(trigger).toHaveFocus()

    trigger.remove()
    drawerControl.remove()
  })
})

type DirtyDrawerApi = ReturnType<typeof useSideDrawerWithDirtyState>

const DirtyDrawerHarness = ({ reportApi }: { reportApi: (api: DirtyDrawerApi) => void }) => {
  const api = useSideDrawerWithDirtyState("editor", "right")
  useLayoutEffect(() => reportApi(api), [api, reportApi])
  return api.discardChangesModal
}

describe("useSideDrawerWithDirtyState", () => {
  beforeEach(() => {
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  const renderDrawer = () => {
    let api: DirtyDrawerApi | undefined
    render(
      <DirtyDrawerHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )
    return () => {
      if (!api) throw new Error("Drawer hook API was not reported")
      return api
    }
  }

  it("opens and closes while retaining dirty state by default", () => {
    const getApi = renderDrawer()

    act(() => getApi().setIsDrawerDirty(true))
    act(() => getApi().open())

    expect(getApi().opened).toBe(true)
    expect(getApi().isDrawerDirty).toBe(true)

    act(() => getApi().close())

    expect(getApi().opened).toBe(false)
    expect(getApi().isDrawerDirty).toBe(true)
  })

  it("resets dirty state when requested during open or close", () => {
    const getApi = renderDrawer()

    act(() => getApi().setIsDrawerDirty(true))
    act(() => getApi().open(true))
    expect(getApi().isDrawerDirty).toBe(false)

    act(() => getApi().setIsDrawerDirty(true))
    act(() => getApi().close(true))
    expect(getApi().isDrawerDirty).toBe(false)
  })

  it("executes a requested change immediately while clean", () => {
    const getApi = renderDrawer()
    const change = vi.fn()

    act(() => getApi().handleChangeRequest(change))

    expect(change).toHaveBeenCalledOnce()
    expect(screen.queryByText(/unsaved changes/i)).not.toBeInTheDocument()
  })

  it("holds a dirty change until the user confirms it", () => {
    const getApi = renderDrawer()
    const change = vi.fn()

    act(() => getApi().setIsDrawerDirty(true))
    act(() => getApi().handleChangeRequest(change))

    expect(change).not.toHaveBeenCalled()
    expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }))

    expect(change).toHaveBeenCalledOnce()
    expect(screen.queryByText(/unsaved changes/i)).not.toBeInTheDocument()
  })

  it("discards a cancelled dirty change", () => {
    const getApi = renderDrawer()
    const change = vi.fn()

    act(() => getApi().setIsDrawerDirty(true))
    act(() => getApi().handleChangeRequest(change))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(change).not.toHaveBeenCalled()
    expect(screen.queryByText(/unsaved changes/i)).not.toBeInTheDocument()
  })
})
