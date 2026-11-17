import { MantineProvider, Stack, Text, Title } from "@mantine/core"
import darkLogo from "../../src/public/lasernet-logo-lockup-white.png"
import lightLogo from "../../src/public/Lasernet-Logo-Primary-Dark.svg"
import { act, fireEvent, screen } from "@testing-library/react"
import { AppStatus } from "components/AppStatus/AppStatus"
import { renderWithMantine } from "./renderWithMantine"

describe("AppStatus", () => {
  it("shows branding and an accessible loading state", () => {
    renderWithMantine(<AppStatus message="Connecting" />)
    expect(screen.getByAltText("Lasernet logo")).toBeVisible()
    expect(screen.getByAltText("Lasernet logo")).toHaveAttribute("src", lightLogo)
    expect(screen.getByRole("status", { name: "Loading" })).toBeVisible()
    expect(screen.getByText("Connecting")).toBeVisible()
  })

  it("replaces loading with the supplied retry action on failure", () => {
    const retry = vi.fn()
    renderWithMantine(<AppStatus error message="Connection failed" onRetry={retry} actionLabel="Reconnect" logo={<span>Custom brand</span>} />)
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(screen.getByRole("alert")).toHaveTextContent("Connection failed")
    expect(screen.getByText("Custom brand")).toBeVisible()
    expect(screen.queryByAltText("Lasernet logo")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Reconnect" }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it("renders a rich error message with valid block markup and default branding", () => {
    renderWithMantine(
      <AppStatus
        error
        message={
          <Stack>
            <Title order={3}>Application failed to start</Title>
            <Text>Please check the logs.</Text>
          </Stack>
        }
      />,
    )
    const alert = screen.getByRole("alert")
    expect(alert.tagName).toBe("DIV")
    expect(alert).toContainElement(screen.getByRole("heading", { name: "Application failed to start" }))
    expect(alert).toHaveTextContent("Please check the logs.")
    expect(screen.getByAltText("Lasernet logo")).toHaveAttribute("src", lightLogo)
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("uses a theme-aware default logo", () => {
    renderWithMantine(<AppStatus />, { defaultColorScheme: "dark" })
    expect(screen.getByAltText("Lasernet logo").getAttribute("src")).toBe(darkLogo)
  })
})

describe("AppStatus loading timeout", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("calls the latest handler once without restarting the countdown on rerender", () => {
    const first = vi.fn()
    const latest = vi.fn()
    const { rerender } = renderWithMantine(<AppStatus timeoutMs={1000} onTimeout={first} />)
    act(() => vi.advanceTimersByTime(500))
    rerender(
      <MantineProvider env="test">
        <AppStatus timeoutMs={1000} onTimeout={latest} />
      </MantineProvider>,
    )
    act(() => vi.advanceTimersByTime(500))
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
    act(() => vi.advanceTimersByTime(5000))
    expect(latest).toHaveBeenCalledOnce()
  })

  it("cancels the warning after the application finishes loading", () => {
    const onTimeout = vi.fn()
    const { unmount } = renderWithMantine(<AppStatus timeoutMs={1000} onTimeout={onTimeout} />)
    unmount()
    act(() => vi.advanceTimersByTime(2000))
    expect(onTimeout).not.toHaveBeenCalled()
  })

  it.each([{ error: true }, { onRetry: vi.fn() }])("cancels the countdown when leaving loading for %o", (props) => {
    const onTimeout = vi.fn()
    const { rerender } = renderWithMantine(<AppStatus timeoutMs={1000} onTimeout={onTimeout} />)
    act(() => vi.advanceTimersByTime(500))
    rerender(
      <MantineProvider env={"test"}>
        <AppStatus {...props} timeoutMs={1000} onTimeout={onTimeout} />
      </MantineProvider>,
    )
    act(() => vi.advanceTimersByTime(2000))
    expect(onTimeout).not.toHaveBeenCalled()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()

    rerender(
      <MantineProvider env={"test"}>
        <AppStatus timeoutMs={1000} onTimeout={onTimeout} />
      </MantineProvider>,
    )
    act(() => vi.advanceTimersByTime(999))
    expect(onTimeout).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onTimeout).toHaveBeenCalledOnce()
  })

  it.each([{ error: true }, { onRetry: vi.fn() }])("does not start a countdown for a non-loading screen %o", (props) => {
    const onTimeout = vi.fn()
    renderWithMantine(<AppStatus {...props} timeoutMs={1000} onTimeout={onTimeout} />)
    act(() => vi.advanceTimersByTime(2000))
    expect(onTimeout).not.toHaveBeenCalled()
  })

  it("uses a twelve-second loading timeout by default", () => {
    const onTimeout = vi.fn()
    renderWithMantine(<AppStatus onTimeout={onTimeout} />)
    act(() => vi.advanceTimersByTime(11999))
    expect(onTimeout).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(onTimeout).toHaveBeenCalledOnce()
  })

  it("cancels the countdown when the handler is removed", () => {
    const onTimeout = vi.fn()
    const { rerender } = renderWithMantine(<AppStatus timeoutMs={1000} onTimeout={onTimeout} />)
    act(() => vi.advanceTimersByTime(500))
    rerender(
      <MantineProvider env={"test"}>
        <AppStatus timeoutMs={1000} />
      </MantineProvider>,
    )
    act(() => vi.advanceTimersByTime(2000))
    expect(onTimeout).not.toHaveBeenCalled()
  })

  it.each([-1, NaN, Infinity])("ignores invalid timeout %s", (timeoutMs) => {
    const onTimeout = vi.fn()
    renderWithMantine(<AppStatus timeoutMs={timeoutMs} onTimeout={onTimeout} />)
    act(() => vi.advanceTimersByTime(20000))
    expect(onTimeout).not.toHaveBeenCalled()
  })
})
