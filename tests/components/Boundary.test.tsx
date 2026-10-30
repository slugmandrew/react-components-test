import { fireEvent, screen } from "@testing-library/react"
import { MantineProvider } from "@mantine/core"
import { Boundary } from "components/Boundary/Boundary"
import { renderWithMantine } from "./renderWithMantine"

describe("Boundary", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("reports a failure and retries after the app resets its query", () => {
    let broken = true
    const onError = vi.fn()
    const onReset = vi.fn(() => {
      broken = false
    })
    function Content() {
      if (broken) throw new Error("Failure")
      return <div>Recovered</div>
    }
    renderWithMantine(
      <Boundary onError={onError} onReset={onReset}>
        <Content />
      </Boundary>,
    )
    expect(screen.getByRole("alert")).toBeVisible()
    expect(onError).toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByText("Recovered")).toBeVisible()
  })

  it("resets on navigation and supports application-owned error policy", () => {
    function Content({ broken }: { broken: boolean }) {
      if (broken) throw new Error("Sign in")
      return <div>New page</div>
    }
    const { rerender } = renderWithMantine(
      <Boundary resetKeys={["first"]} renderError={({ error }) => <div>{error.message}</div>}>
        <Content broken />
      </Boundary>,
    )
    expect(screen.getByText("Sign in")).toBeVisible()
    rerender(
      <MantineProvider env="test">
        <Boundary resetKeys={["next"]}>
          <Content broken={false} />
        </Boundary>
      </MantineProvider>,
    )
    expect(screen.getByText("New page")).toBeVisible()
  })
})

function Broken({ error = new Error("Failure") }: { error?: unknown }): never {
  throw error
}

describe("Boundary error policy", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it("shows access denied without retrying or exposing a diagnostic reference", () => {
    const reference = vi.fn()
    renderWithMantine(
      <Boundary classifyError={() => "forbidden"} getErrorReference={reference}>
        <Broken />
      </Boundary>,
    )
    expect(screen.getByRole("heading", { name: "Access Denied" })).toBeVisible()
    expect(screen.getByText("You don't have permission to view this resource.")).toBeVisible()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(reference).not.toHaveBeenCalled()
  })

  it("shows not-found guidance with an optional safe reference and no retry", () => {
    renderWithMantine(
      <Boundary classifyError={() => "not-found"} getErrorReference={() => ({ message: "Missing item", status: 404 })}>
        <Broken />
      </Boundary>,
    )
    expect(screen.getByRole("heading", { name: "Not Found" })).toBeVisible()
    expect(screen.getByLabelText("Error Reference")).toBeVisible()
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument()
  })

  it("uses an explicit authentication action without resetting or automatically retrying", () => {
    const recover = vi.fn()
    const reset = vi.fn()
    const reference = vi.fn()
    renderWithMantine(
      <Boundary
        classifyError={() => "unauthorised"}
        onUnauthorised={recover}
        unauthorisedMessage={"Please authenticate"}
        unauthorisedActionLabel={"Sign in"}
        onReset={reset}
        getErrorReference={reference}>
        <Broken />
      </Boundary>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Please authenticate")
    expect(screen.getByAltText("Lasernet logo")).toBeVisible()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(recover).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }))
    expect(recover).toHaveBeenCalledTimes(1)
    expect(reset).not.toHaveBeenCalled()
    expect(reference).not.toHaveBeenCalled()
  })

  it("does not invent an authentication action when none is supplied", () => {
    renderWithMantine(
      <Boundary classifyError={() => "unauthorised"}>
        <Broken />
      </Boundary>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Your session has expired. Please sign in again.")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("rethrows the original error to an outer boundary", () => {
    const error = new Error("Server starting")
    const outerFallback = vi.fn(() => <div>Application recovery</div>)
    renderWithMantine(
      <Boundary renderError={outerFallback}>
        <Boundary classifyError={() => "rethrow"}>
          <Broken error={error} />
        </Boundary>
      </Boundary>,
    )
    expect(screen.getByText("Application recovery")).toBeVisible()
    expect(outerFallback).toHaveBeenCalledWith(expect.objectContaining({ error }))
  })

  it("lets a custom renderer override the built-in policy", () => {
    const classify = vi.fn(() => "rethrow" as const)
    renderWithMantine(
      <Boundary classifyError={classify} renderError={() => <div>Custom recovery</div>}>
        <Broken />
      </Boundary>,
    )
    expect(screen.getByText("Custom recovery")).toBeVisible()
    expect(classify).not.toHaveBeenCalled()
  })

  it("keeps the reference timestamp stable when application callbacks change", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"))
    const error = new Error("Failure")
    const { rerender } = renderWithMantine(
      <Boundary getErrorReference={() => ({ message: "Safe message", location: "First" })}>
        <Broken error={error} />
      </Boundary>,
    )
    const reference = () => JSON.parse(atob((screen.getByLabelText("Error Reference") as HTMLInputElement).value))
    expect(reference()).toEqual({ message: "Safe message", location: "First", timestamp: "2026-01-01T10:00:00.000Z" })
    vi.setSystemTime(new Date("2026-01-01T10:01:00Z"))
    rerender(
      <MantineProvider env="test">
        <Boundary getErrorReference={() => ({ message: "Safe message", location: "Second" })}>
          <Broken error={error} />
        </Boundary>
      </MantineProvider>,
    )
    expect(reference()).toEqual({ message: "Safe message", location: "Second", timestamp: "2026-01-01T10:00:00.000Z" })
  })

  it("leaves transport classification to the app and supports contextual messages and retry labels", () => {
    renderWithMantine(
      <Boundary title={"Unable to load Jobs"} message={"Please reload the queue."} retryLabel={"Reload queue"}>
        <Broken error={{ status: 404 }} />
      </Boundary>,
    )
    expect(screen.getByRole("heading", { name: "Unable to load Jobs" })).toBeVisible()
    expect(screen.getByText("Please reload the queue.")).toBeVisible()
    expect(screen.getByRole("button", { name: "Reload queue" })).toBeVisible()
    expect(screen.queryByLabelText("Error Reference")).not.toBeInTheDocument()
  })
})
