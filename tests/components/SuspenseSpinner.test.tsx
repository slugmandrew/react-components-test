import { act, screen } from "@testing-library/react"
import { SuspenseSpinner } from "components/SuspenseSpinner/SuspenseSpinner"
import { renderWithMantine } from "./renderWithMantine"

describe("SuspenseSpinner", () => {
  it("replaces its loading status with resolved content", async () => {
    let ready = false
    let resolve!: () => void
    const promise = new Promise<void>((done) => {
      resolve = done
    })
    function Content() {
      if (!ready) throw promise
      return <div>Loaded result</div>
    }
    renderWithMantine(
      <SuspenseSpinner>
        <Content />
      </SuspenseSpinner>,
    )
    expect(screen.getByRole("status", { name: "Loading content" })).toBeVisible()
    await act(async () => {
      ready = true
      resolve()
      await promise
    })
    expect(screen.getByText("Loaded result")).toBeVisible()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("uses a supplied fallback", () => {
    function Pending(): never {
      throw new Promise(() => undefined)
    }
    renderWithMantine(
      <SuspenseSpinner fallback={<div>Preparing preview</div>}>
        <Pending />
      </SuspenseSpinner>,
    )
    expect(screen.getByText("Preparing preview")).toBeVisible()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})
