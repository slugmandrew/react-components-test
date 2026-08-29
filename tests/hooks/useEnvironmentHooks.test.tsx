import { MantineProvider, createTheme } from "@mantine/core"
import { act, renderHook } from "@testing-library/react"
import { PropsWithChildren } from "react"
import { useDesktopSidebarExpandedStorage } from "../../src/lib/hooks/useDesktopSidebarExpandedStorage"
import { useIsMobile } from "../../src/lib/hooks/useIsMobile"
import { useIsTablet } from "../../src/lib/hooks/useIsTablet"
import { useIsWidescreen } from "../../src/lib/hooks/useIsWidescreen"
import { useLockBodyScroll } from "../../src/lib/hooks/useLockBodyScroll"
import { useNotificationStorage } from "../../src/lib/hooks/useNotificationStorage"

const theme = createTheme({
  breakpoints: {
    xs: "20em",
    sm: "40em",
    md: "55em",
    lg: "70em",
    xl: "85em",
    xxl: "100em",
  },
})

const mantineWrapper = ({ children }: PropsWithChildren) => <MantineProvider theme={theme}>{children}</MantineProvider>

const setMatchingMediaQuery = (matchingQuery: string) => {
  const matchMedia = vi.fn((query: string) => ({
    matches: query === matchingQuery,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))

  Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: matchMedia })
  return matchMedia
}

describe("responsive hooks", () => {
  it("reports a mobile viewport using the theme small breakpoint", () => {
    const matchMedia = setMatchingMediaQuery("(max-width: 40em)")

    const { result } = renderHook(() => useIsMobile(), { wrapper: mantineWrapper })

    expect(result.current).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith("(max-width: 40em)")
  })

  it("reports a tablet viewport between the theme small and large breakpoints", () => {
    const matchMedia = setMatchingMediaQuery("(min-width: 40em) and (max-width: 70em)")

    const { result } = renderHook(() => useIsTablet(), { wrapper: mantineWrapper })

    expect(result.current).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith("(min-width: 40em) and (max-width: 70em)")
  })

  it("reports a widescreen viewport using the theme maximum breakpoint", () => {
    const matchMedia = setMatchingMediaQuery("(min-width: 100em)")

    const { result } = renderHook(() => useIsWidescreen(), { wrapper: mantineWrapper })

    expect(result.current).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith("(min-width: 100em)")
  })
})

describe("storage hooks", () => {
  beforeEach(() => localStorage.clear())

  it("persists the desktop sidebar preference", () => {
    const { result } = renderHook(() => useDesktopSidebarExpandedStorage())

    expect(result.current[0]).toBe(false)

    act(() => result.current[1](true))

    expect(result.current[0]).toBe(true)
    expect(localStorage.getItem("formpipe-sidebar-expanded")).toBe("true")
  })

  it("persists notification history", () => {
    const notification = {
      id: "saved-notification",
      title: "Saved",
      message: "The document was saved",
      variant: "success" as const,
      timestamp: 1_786_147_200_000,
    }
    const { result } = renderHook(() => useNotificationStorage())

    expect(result.current[0]).toEqual([])

    act(() => result.current[1]([notification]))

    expect(result.current[0]).toEqual([notification])
    expect(JSON.parse(localStorage.getItem("formpipe-notifications") ?? "null")).toEqual([notification])
  })
})

describe("useLockBodyScroll", () => {
  afterEach(() => {
    document.body.style.overflow = ""
  })

  it("locks and unlocks body scrolling as its state changes", () => {
    const { rerender } = renderHook(({ locked }) => useLockBodyScroll(locked), {
      initialProps: { locked: false },
    })

    expect(document.body.style.overflow).toBe("")

    rerender({ locked: true })
    expect(document.body.style.overflow).toBe("hidden")

    rerender({ locked: false })
    expect(document.body.style.overflow).toBe("")
  })

  it("restores body scrolling when the consumer unmounts", () => {
    const { unmount } = renderHook(() => useLockBodyScroll(true))

    expect(document.body.style.overflow).toBe("hidden")

    unmount()
    expect(document.body.style.overflow).toBe("")
  })
})
