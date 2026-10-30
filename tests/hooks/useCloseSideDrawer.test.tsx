import { act, renderHook } from "@testing-library/react"
import { useCloseSideDrawer } from "../../src/lib/hooks/useCloseSideDrawer"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"

describe("useCloseSideDrawer", () => {
  afterEach(() => useGlobalStore.setState({ activeRightPanel: undefined, activeLeftPanel: undefined, activeTopPanel: undefined }))

  it("closes side drawers on mount and navigation, preserving top drawers and same-page edits", () => {
    useGlobalStore.setState({ activeRightPanel: "edit", activeLeftPanel: "filter", activeTopPanel: "account" })
    const { rerender } = renderHook(({ path }) => useCloseSideDrawer(path), { initialProps: { path: "/first" } })
    expect(useGlobalStore.getState().activeRightPanel).toBeUndefined()
    expect(useGlobalStore.getState().activeLeftPanel).toBeUndefined()
    expect(useGlobalStore.getState().activeTopPanel).toBe("account")
    act(() => useGlobalStore.getState().setActiveRightPanel("new-edit"))
    rerender({ path: "/first" })
    expect(useGlobalStore.getState().activeRightPanel).toBe("new-edit")
    rerender({ path: "/next" })
    expect(useGlobalStore.getState().activeRightPanel).toBeUndefined()
  })
})
