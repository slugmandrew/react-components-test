import { act, renderHook } from "@testing-library/react"
import { useChangeHandling } from "../../src/lib/hooks/useChangeHandling"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { useRequestedState } from "../../src/lib/hooks/useRequestedState"

describe("useGlobalStore", () => {
  beforeEach(() => {
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("starts with no user, application, sidebar expansion, or active drawers", () => {
    const state = useGlobalStore.getState()

    expect(state.currentUser).toEqual({ name: "", email: "" })
    expect(state.currentAppName).toBeUndefined()
    expect(state.sidebarExpanded).toBe(false)
    expect(state.activeTopPanel).toBeUndefined()
    expect(state.activeLeftPanel).toBeUndefined()
    expect(state.activeRightPanel).toBeUndefined()
    expect(state.pinnedPanel).toEqual({ top: undefined, left: undefined, right: undefined })
  })

  it("updates the user, application, and sidebar state", () => {
    act(() => {
      const state = useGlobalStore.getState()
      state.setCurrentUser({ name: "Ada Lovelace", email: "ada@example.com" })
      state.setCurrentAppName("Keep")
      state.setSidebarExpanded(true)
    })

    expect(useGlobalStore.getState()).toMatchObject({
      currentUser: { name: "Ada Lovelace", email: "ada@example.com" },
      currentAppName: "Keep",
      sidebarExpanded: true,
    })
  })

  it.each([
    ["top", "setActiveTopPanel", "activeTopPanel"],
    ["left", "setActiveLeftPanel", "activeLeftPanel"],
    ["right", "setActiveRightPanel", "activeRightPanel"],
  ] as const)("updates and clears the %s drawer", (_region, setterName, stateName) => {
    act(() => useGlobalStore.getState()[setterName]("details"))
    expect(useGlobalStore.getState()[stateName]).toBe("details")

    act(() => useGlobalStore.getState()[setterName](undefined))
    expect(useGlobalStore.getState()[stateName]).toBeUndefined()
  })

  it.each(["top", "left", "right"] as const)("pins and unpins the %s drawer independently", (region) => {
    act(() => useGlobalStore.getState().setPinnedPanel(region, "details"))

    expect(useGlobalStore.getState().pinnedPanel).toEqual({
      top: region === "top" ? "details" : undefined,
      left: region === "left" ? "details" : undefined,
      right: region === "right" ? "details" : undefined,
    })

    act(() => useGlobalStore.getState().setPinnedPanel(region, undefined))

    expect(useGlobalStore.getState().pinnedPanel).toEqual({
      top: undefined,
      left: undefined,
      right: undefined,
    })
  })
})

describe("useChangeHandling", () => {
  it("executes a requested change immediately while clean", () => {
    const change = vi.fn()
    const { result } = renderHook(() => useChangeHandling(false))

    act(() => result.current.handleChangeRequest(change))

    expect(change).toHaveBeenCalledOnce()
    expect(result.current.requestedChange).toBeNull()
  })

  it("holds a dirty change until it is confirmed, then clears it", () => {
    const change = vi.fn()
    const { result } = renderHook(() => useChangeHandling(true))

    act(() => result.current.handleChangeRequest(change))
    expect(change).not.toHaveBeenCalled()
    expect(result.current.requestedChange).toBe(change)

    act(() => result.current.confirmChange())
    expect(change).toHaveBeenCalledOnce()
    expect(result.current.requestedChange).toBeNull()
  })

  it("discards a cancelled dirty change", () => {
    const change = vi.fn()
    const { result } = renderHook(() => useChangeHandling(true))

    act(() => result.current.handleChangeRequest(change))
    act(() => result.current.cancelChange())

    expect(change).not.toHaveBeenCalled()
    expect(result.current.requestedChange).toBeNull()
  })

  it("does nothing when confirm is called without a requested change", () => {
    const { result } = renderHook(() => useChangeHandling(true))

    act(() => result.current.confirmChange())

    expect(result.current.requestedChange).toBeNull()
  })

  it("uses the latest dirty state after rerender", () => {
    const change = vi.fn()
    const { result, rerender } = renderHook(({ isDirty }) => useChangeHandling(isDirty), {
      initialProps: { isDirty: true },
    })

    rerender({ isDirty: false })
    act(() => result.current.handleChangeRequest(change))

    expect(change).toHaveBeenCalledOnce()
    expect(result.current.requestedChange).toBeNull()
  })
})

describe("useRequestedState", () => {
  it("routes a state update through the supplied change request", () => {
    let applyRequestedChange: (() => void) | undefined
    const handleChangeRequest = vi.fn((change: () => void) => {
      applyRequestedChange = change
    })
    const onStateChange = vi.fn()
    const { result } = renderHook(() => useRequestedState({ initial: "first", handleChangeRequest, onStateChange }))

    act(() => result.current[1]("second"))

    expect(result.current[0]).toBe("first")
    expect(onStateChange).not.toHaveBeenCalled()

    act(() => applyRequestedChange?.())

    expect(result.current[0]).toBe("second")
    expect(onStateChange).toHaveBeenCalledWith("second")
  })

  it("applies a forced update without requesting permission", () => {
    const handleChangeRequest = vi.fn()
    const onStateChange = vi.fn()
    const { result } = renderHook(() => useRequestedState({ initial: false, handleChangeRequest, onStateChange }))

    act(() => result.current[1](true, true))

    expect(result.current[0]).toBe(true)
    expect(handleChangeRequest).not.toHaveBeenCalled()
    expect(onStateChange).toHaveBeenCalledWith(true)
  })

  it("supports object state without requiring an on-change callback", () => {
    const handleChangeRequest = (change: () => void) => change()
    const initial = { page: 1 }
    const next = { page: 2 }
    const { result } = renderHook(() => useRequestedState({ initial, handleChangeRequest }))

    act(() => result.current[1](next))

    expect(result.current[0]).toBe(next)
  })

  it("applies falsy state values without coercing them", () => {
    const handleChangeRequest = (change: () => void) => change()
    const { result } = renderHook(() => useRequestedState({ initial: "selected", handleChangeRequest }))

    act(() => result.current[1](""))

    expect(result.current[0]).toBe("")
  })

  it("uses replacement callbacks supplied on rerender", () => {
    const firstHandler = vi.fn()
    const secondHandler = vi.fn((change: () => void) => change())
    const firstOnChange = vi.fn()
    const secondOnChange = vi.fn()
    const { result, rerender } = renderHook(({ handleChangeRequest, onStateChange }) => useRequestedState({ initial: 1, handleChangeRequest, onStateChange }), {
      initialProps: { handleChangeRequest: firstHandler, onStateChange: firstOnChange },
    })

    rerender({ handleChangeRequest: secondHandler, onStateChange: secondOnChange })
    act(() => result.current[1](2))

    expect(firstHandler).not.toHaveBeenCalled()
    expect(firstOnChange).not.toHaveBeenCalled()
    expect(secondHandler).toHaveBeenCalledOnce()
    expect(secondOnChange).toHaveBeenCalledWith(2)
    expect(result.current[0]).toBe(2)
  })
})
