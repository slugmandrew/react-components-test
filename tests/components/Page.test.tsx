import { screen } from "@testing-library/react"
import { Page, SimplePage } from "components/Page/Page"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

let mobile = false

vi.mock("../../src/lib/hooks/useIsMobile", () => ({
  useIsMobile: () => mobile,
}))

describe("Page", () => {
  beforeEach(() => {
    // jsdom has no layout observer; browser stories exercise sticky positioning.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    mobile = false
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("sets an app-specific document title and lays out both panels", () => {
    useGlobalStore.getState().setCurrentAppName("Process Studio")
    renderWithMantine(
      <Page
        title="Browser title"
        header={{ title: "Visible title", highlight: 1 }}
        gap="sm"
        leftPanel={<aside>Left panel</aside>}
        rightPanel={<aside>Right panel</aside>}>
        Page content
      </Page>,
    )

    expect(document.title).toBe("Browser title - Process Studio")
    expect(screen.getByTitle("Visible title")).toBeInTheDocument()
    expect(screen.getByText("Left panel")).toBeInTheDocument()
    expect(screen.getByText("Right panel")).toBeInTheDocument()
    expect(screen.getByText("Page content")).toBeInTheDocument()
  })

  it("falls back to the header and group names", () => {
    renderWithMantine(<Page header={{ title: "Fallback title", highlight: 1 }}>Content</Page>)

    expect(document.title).toBe("Fallback title - Lasernet Group")
  })

  it("sets document titles for simple pages", () => {
    renderWithMantine(<SimplePage pageTitle="Custom layout">Custom content</SimplePage>)

    expect(document.title).toBe("Custom layout - Lasernet Group")
    expect(screen.getByText("Custom content")).toBeInTheDocument()
  })
})
