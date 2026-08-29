import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { ReactNode } from "react"
import { Page, SimplePage } from "components/Page/Page"
import { PageHeader } from "components/PageHeader/PageHeader"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"

let mobile = false
let scrollY = 0

vi.mock("../../src/lib/hooks/useIsMobile", () => ({
  useIsMobile: () => mobile,
}))

vi.mock("@mantine/hooks", async (importOriginal) => {
  const original = await importOriginal<typeof import("@mantine/hooks")>()
  return {
    ...original,
    useWindowScroll: () => [{ x: 0, y: scrollY }, vi.fn()],
  }
})

const renderWithMantine = (ui: ReactNode) => render(<MantineProvider env="test">{ui}</MantineProvider>)

describe("PageHeader", () => {
  beforeEach(() => {
    mobile = false
    scrollY = 0
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("renders the desktop layout and invokes secondary actions", async () => {
    const secondaryAction = vi.fn()
    renderWithMantine(
      <PageHeader
        title="Customer details"
        highlight="Customer"
        description="Review the customer"
        leftSection={[<button key="edit">Edit</button>]}
        rightSection={[<button key="save">Save</button>]}
        secondaryActions={[
          { label: "Archive", icon: "file-plus", onClick: secondaryAction },
          { label: "Duplicate", onClick: vi.fn() },
        ]}
      />,
    )

    expect(screen.getByText("Review the customer")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole("button").at(-1)!)
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))

    expect(secondaryAction).toHaveBeenCalledOnce()
  })

  it("renders mobile sections and responds to scroll and global panel state", () => {
    mobile = true
    const { rerender } = renderWithMantine(
      <PageHeader
        title="Orders"
        highlight={1}
        leftSection={[<span key="filter">Filters</span>]}
        rightSection={[<button key="create">Create</button>]}
        secondaryActions={[{ label: "Export", onClick: vi.fn() }]}
      />,
    )

    expect(screen.getByText("Filters")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument()

    scrollY = 100
    rerender(
      <MantineProvider env="test">
        <PageHeader title="Orders" highlight={1} rightSection={[<button key="create">Create</button>]} />
      </MantineProvider>,
    )

    scrollY = 50
    rerender(
      <MantineProvider env="test">
        <PageHeader title="Orders" highlight={1} rightSection={[<button key="create">Create</button>]} />
      </MantineProvider>,
    )

    useGlobalStore.getState().setActiveRightPanel("details")
    rerender(
      <MantineProvider env="test">
        <PageHeader title="Orders" highlight={1} rightSection={[<button key="create">Create</button>]} />
      </MantineProvider>,
    )

    expect(screen.getByText("Orders")).toBeInTheDocument()
  })
})

describe("Page", () => {
  beforeEach(() => {
    mobile = false
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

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
