import { screen } from "@testing-library/react"
import { AppLayout } from "components/AppLayout/AppLayout"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"
import { renderWithMantine } from "./renderWithMantine"

describe("AppLayout", () => {
  beforeEach(() => {
    localStorage.clear()
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("renders an application shell with its optional regions", () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    useGlobalStore.setState({ sidebarExpanded: true })
    renderWithMantine(
      <AppLayout header="Header" sidebar="Navigation" footer="Footer">
        Main content
      </AppLayout>,
    )

    expect(screen.getByText("Header")).toBeInTheDocument()
    expect(screen.getAllByText("Navigation")).toHaveLength(2)
    expect(screen.getByText("Footer")).toBeInTheDocument()
    expect(screen.getByText("Main content")).toBeInTheDocument()
  })

  it("renders without optional regions", () => {
    renderWithMantine(<AppLayout header="Header only">Main only</AppLayout>)
    expect(screen.getByText("Header only")).toBeInTheDocument()
    expect(screen.getByText("Main only")).toBeInTheDocument()
  })
})
