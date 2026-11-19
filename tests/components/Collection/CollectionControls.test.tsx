import { FormpipeMantineProvider } from "../../../src/lib/main"
import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CollectionFilter, CollectionDisplayOptions } from "../../../src/lib/components/Collection/CollectionControls"
import { CollectionLayout, CollectionPagination } from "../../../src/lib/components/Collection/Collection"
import { FC } from "react"
import { CollectionGrouping, CollectionOptions, useCollection } from "../../../src/lib/hooks/useCollection"
import { render } from "./render"
import { CollectionView, namedCollection } from "../../../src/lib/utils/collection"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const items = Array.from({ length: 41 }, (_, i) => ({ name: `item-${i + 1}`, label: `Item ${i + 1}` }))
const groupings: CollectionGrouping<(typeof items)[number]>[] = [
  {
    value: "parity",
    label: "Parity",
    groups: [
      { key: "0", label: "Even" },
      { key: "1", label: "Odd" },
    ],
    getGroupKey: (item) => String(Number(item.name.split("-")[1]) % 2),
  },
]

type BrowserProps = Pick<CollectionOptions<(typeof items)[number]>, "availableViews" | "availableDensities"> & {
  label?: string
  defaultView?: CollectionView
  views?: boolean
  availableGroupings?: CollectionGrouping<(typeof items)[number]>[]
}

const Browser: FC<BrowserProps> = ({
  label = "definitions",
  availableGroupings = groupings,
  defaultView,
  views = true,
  availableViews,
  availableDensities,
}) => {
  const collection = useCollection({
    label,
    items,
    ...namedCollection,
    pageSize: 20,
    defaultView,
    availableViews,
    availableDensities,
    groupings: availableGroupings,
    defaultGroupBy: "parity",
  })
  return (
    <>
      <header>
        <CollectionFilter {...collection} />
      </header>
      <main>
        <CollectionDisplayOptions {...collection} views={views} />
        <section aria-label={"Results"}>
          <CollectionLayout
            {...collection}
            renderGridItem={(item, density) => (
              <div data-density={density} data-view={"grid"}>
                {item.label}
              </div>
            )}
            renderListItem={(item, density) => (
              <div data-density={density} data-view={"list"}>
                {item.label}
              </div>
            )}
          />
        </section>
        <CollectionPagination {...collection} />
      </main>
    </>
  )
}
const results = () =>
  within(screen.getByRole("region", { name: "Results" }))
    .getAllByText(/^Item \d+$/)
    .map((item) => item.textContent)

describe("detached collection controls", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 40))
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1024)
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(768)
  })
  afterEach(() => vi.restoreAllMocks())
  test("shares state between header, popover and results; groups before paging and resets page when grouping changes", async () => {
    const user = userEvent.setup()
    render(<Browser />)
    expect(screen.queryByRole("status")).toBeNull()
    expect(screen.queryByLabelText("Sort definitions")).toBeNull()
    expect(results()[0]).toBe("Item 2")
    expect(screen.getByText("Even", { exact: true })).toBeVisible()
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(results()).toEqual(["Item 41"])
    expect(screen.getByText("Odd", { exact: true })).toBeVisible()
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await user.click(await screen.findByRole("switch", { name: "Group by parity" }))
    expect(results()[0]).toBe("Item 1")
    expect(screen.queryByRole("heading")).toBeNull()
    await user.click(screen.getByRole("combobox", { name: "Sort definitions" }))
    await user.click(await screen.findByRole("option", { name: "Label Z–A" }))
    expect(results()[0]).toBe("Item 41")
    await user.click(screen.getByRole("button", { name: "Toggle List View" }))
    await user.keyboard("{Escape}")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Display options for definitions" })))
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    expect(screen.getByRole("status").textContent).toBe("11 of 41 definitions")
    expect(results()[0]).toBe("Item 29")
    expect(document.activeElement).toBe(screen.getByLabelText("Filter definitions"))
  })
  test("uses the controller label across detached controls and feedback after a rerender", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Browser />)
    await user.type(screen.getByRole("textbox", { name: "Filter definitions" }), "item-2")
    rerender(
      <FormpipeMantineProvider>
        <Browser label={"documents"} />
      </FormpipeMantineProvider>,
    )
    expect(screen.getByRole("textbox", { name: "Filter documents" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Clear documents filter" })).toBeTruthy()
    expect(screen.getByRole("status").textContent).toBe("11 of 41 documents")
    await user.click(screen.getByRole("button", { name: "Display options for documents" }))
    expect(await screen.findByRole("combobox", { name: "Sort documents" })).toBeTruthy()
    expect(screen.getByRole("group", { name: "documents view" })).toBeTruthy()
  })
  test("selects between multiple grouping choices and ungrouped results", async () => {
    const user = userEvent.setup()
    render(
      <Browser
        availableGroupings={[
          ...groupings,
          {
            value: "last-first",
            label: "Last first",
            groups: [
              { key: "last", label: "Last item" },
              { key: "rest", label: "Remaining items" },
            ],
            getGroupKey: (item) => (item.name === "item-41" ? "last" : "rest"),
          },
        ]}
      />,
    )
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await user.click(await screen.findByRole("combobox", { name: "Group by" }))
    await user.click(await screen.findByRole("option", { name: "Last first" }))
    expect(results()[0]).toBe("Item 41")
    expect(screen.getByText("Last item", { exact: true })).toBeVisible()
    expect(screen.queryByText("Even", { exact: true })).toBeNull()
    await user.click(screen.getByRole("combobox", { name: "Group by" }))
    await user.click(await screen.findByRole("option", { name: "None" }))
    expect(results()[0]).toBe("Item 1")
    expect(screen.queryByRole("heading")).toBeNull()
    expect(screen.queryByRole("switch")).toBeNull()
  })
  test("omits grouping controls when no choices are supplied", async () => {
    const user = userEvent.setup()
    render(<Browser availableGroupings={[]} />)
    expect(results()[0]).toBe("Item 1")
    expect(screen.queryByRole("heading")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    expect(screen.queryByRole("switch")).toBeNull()
    expect(screen.queryByRole("combobox", { name: "Group by" })).toBeNull()
  })

  test("changes density from either view without changing the page", async () => {
    const user = userEvent.setup()
    render(<Browser />)
    await user.click(screen.getByRole("button", { name: "2" }))
    const pageItems = results()
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    expect(await screen.findByRole("button", { name: "Regular density for definitions" })).toHaveAttribute("aria-pressed", "true")
    screen.getByRole("button", { name: "Compact density for definitions" }).focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("button", { name: "Compact density for definitions" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "Compact density for definitions" })).toHaveFocus()
    expect(screen.getByText("Showing 21–40 of 41")).toBeVisible()
    expect(results()).toEqual(pageItems)
    for (const item of within(screen.getByRole("region", { name: "Results" })).getAllByText(/^Item \d+$/)) {
      expect(item).toHaveAttribute("data-density", "compact")
    }
    await user.click(screen.getByRole("button", { name: "Toggle List View" }))
    expect(screen.getByRole("button", { name: "Compact density for definitions" })).toHaveAttribute("aria-pressed", "true")
    for (const item of within(screen.getByRole("region", { name: "Results" })).getAllByText(/^Item \d+$/)) {
      expect(item).toHaveAttribute("data-density", "compact")
    }
    await user.click(screen.getByRole("button", { name: "Regular density for definitions" }))
    await user.click(screen.getByRole("button", { name: "Toggle Grid View" }))
    expect(screen.getByRole("button", { name: "Regular density for definitions" })).toHaveAttribute("aria-pressed", "true")
    expect(results()).toEqual(pageItems)
    for (const item of within(screen.getByRole("region", { name: "Results" })).getAllByText(/^Item \d+$/)) {
      expect(item).toHaveAttribute("data-density", "regular")
    }
  })

  test.each(["list", "grid"] as const)("offers density for a fixed %s view with the view switcher hidden", async (defaultView) => {
    render(<Browser defaultView={defaultView} views={false} />)
    await userEvent.click(screen.getByRole("button", { name: "Display options for definitions" }))
    expect(await screen.findByRole("button", { name: "Regular density for definitions" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.queryByRole("button", { name: "Toggle Grid View" })).toBeNull()
  })

  test("switches both views in compact-only mode without showing density controls", async () => {
    const user = userEvent.setup()
    render(<Browser availableDensities={["compact"]} />)
    await user.click(screen.getByRole("button", { name: "2" }))
    const pageItems = results()
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    expect(await screen.findByRole("button", { name: "Toggle Grid View" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.queryByRole("button", { name: "Regular density for definitions" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Compact density for definitions" })).not.toBeInTheDocument()
    for (const view of ["list", "grid"] as const) {
      await user.click(screen.getByRole("button", { name: view === "list" ? "Toggle List View" : "Toggle Grid View" }))
      expect(results()).toEqual(pageItems)
      for (const item of within(screen.getByRole("region", { name: "Results" })).getAllByText(/^Item \d+$/)) {
        expect(item).toHaveAttribute("data-view", view)
        expect(item).toHaveAttribute("data-density", "compact")
      }
    }
  })

  test.each(["grid", "list"] as const)("hides the view control for a fixed %s view and keeps both densities usable", async (view) => {
    const user = userEvent.setup()
    render(<Browser availableViews={[view]} />)
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Regular density for definitions" })).toBeVisible())
    expect(screen.queryByRole("button", { name: "Toggle Grid View" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Toggle List View" })).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Compact density for definitions" }))
    for (const item of within(screen.getByRole("region", { name: "Results" })).getAllByText(/^Item \d+$/)) {
      expect(item).toHaveAttribute("data-view", view)
      expect(item).toHaveAttribute("data-density", "compact")
    }
  })

  test("keeps sorting available when both presentation settings are fixed", async () => {
    render(<Browser availableViews={["list"]} availableDensities={["regular"]} />)
    await userEvent.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Sort definitions" })).toBeVisible())
    expect(screen.queryByRole("button", { name: "Toggle List View" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Regular density for definitions" })).not.toBeInTheDocument()
  })
})
