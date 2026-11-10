import { FormpipeMantineProvider } from "../../../src/lib/main"
import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CollectionFilter, CollectionDisplayOptions } from "../../../src/lib/components/Collection/CollectionControls"
import { CollectionLayout, CollectionPagination } from "../../../src/lib/components/Collection/Collection"
import { FC } from "react"
import { CollectionGrouping, useCollection } from "../../../src/lib/hooks/useCollection"
import { render } from "./render"
import { namedCollection } from "../../../src/lib/utils/collection"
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

type BrowserProps = {
  label?: string
  availableGroupings?: CollectionGrouping<(typeof items)[number]>[]
}

const Browser: FC<BrowserProps> = ({ label = "definitions", availableGroupings = groupings }) => {
  const collection = useCollection({
    label,
    items,
    ...namedCollection,
    pageSize: 20,
    groupings: availableGroupings,
    defaultGroupBy: "parity",
  })
  return (
    <>
      <header>
        <CollectionFilter {...collection} />
      </header>
      <main>
        <CollectionDisplayOptions {...collection} />
        <section aria-label={"Results"}>
          <CollectionLayout {...collection} renderGridItem={(item) => <div>{item.label}</div>} renderListItem={(item) => <div>{item.label}</div>} />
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
    expect(screen.getByRole("heading", { name: "Even" })).toBeVisible()
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(results()).toEqual(["Item 41"])
    expect(screen.getByRole("heading", { name: "Odd" })).toBeVisible()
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
    expect(screen.getByRole("heading", { name: "Last item" })).toBeVisible()
    expect(screen.queryByRole("heading", { name: "Even" })).toBeNull()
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
})
