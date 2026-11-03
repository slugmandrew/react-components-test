import { FormpipeMantineProvider } from "../../../src/lib/main"
import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CollectionFilter, CollectionDisplayOptions, CollectionFeedback } from "../../../src/lib/components/Collection/CollectionControls"
import { CollectionLayout, CollectionPagination } from "../../../src/lib/components/Collection/Collection"
import { CollectionPreferences } from "../../../src/lib/components/Collection/CollectionPreferences"
import { FC } from "react"
import { CollectionGrouping, useCollection } from "../../../src/lib/hooks/useCollection"
import { render } from "./render"
import { namedCollection } from "../../../src/lib/utils/collection"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const items = Array.from({ length: 41 }, (_, i) => ({ name: `item-${i + 1}`, label: `Item ${i + 1}` }))
const groupings = [{ value: "parity", label: "Parity", getGroupOrder: (item: (typeof items)[number]) => Number(item.name.split("-")[1]) % 2 }]

type BrowserProps = {
  label?: string
  availableGroupings?: CollectionGrouping<(typeof items)[number]>[]
}

const Browser: FC<BrowserProps> = ({ label = "definitions", availableGroupings = groupings }) => {
  const collection = useCollection({
    label,
    id: "popover-example",
    items,
    ...namedCollection,
    pageSize: 20,
    groupings: availableGroupings,
    defaultGroupBy: "parity",
  })
  return (
    <>
      <header>
        <CollectionFilter collection={collection} />
      </header>
      <main>
        <CollectionDisplayOptions collection={collection} />
        <CollectionFeedback collection={collection} />
        <CollectionLayout view={collection.view}>
          <ol aria-label="Results">
            {collection.items.map((item) => (
              <li key={item.name}>{item.label}</li>
            ))}
          </ol>
        </CollectionLayout>
        <CollectionPagination collection={collection} />
      </main>
    </>
  )
}
const results = () =>
  within(screen.getByRole("list", { name: "Results" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent)

describe("detached collection controls", () => {
  beforeEach(() => {
    localStorage.clear()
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
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(results()).toEqual(["Item 41"])
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await user.click(await screen.findByRole("switch", { name: "Group by parity" }))
    expect(results()[0]).toBe("Item 1")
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
        <Browser label="documents" />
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
      <Browser availableGroupings={[...groupings, { value: "last-first", label: "Last first", getGroupOrder: (item) => (item.name === "item-41" ? 0 : 1) }]} />,
    )
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await user.click(await screen.findByRole("combobox", { name: "Group by" }))
    await user.click(await screen.findByRole("option", { name: "Last first" }))
    expect(results()[0]).toBe("Item 41")
    await user.click(screen.getByRole("combobox", { name: "Group by" }))
    await user.click(await screen.findByRole("option", { name: "None" }))
    expect(results()[0]).toBe("Item 1")
    expect(screen.queryByRole("switch")).toBeNull()
  })
  test("persists grouping with sort and view per user, but not the filter", async () => {
    const user = userEvent.setup()
    const first = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    await user.click(await screen.findByRole("switch", { name: "Group by parity" }))
    await user.click(screen.getByRole("combobox", { name: "Sort definitions" }))
    await user.click(await screen.findByRole("option", { name: "Label Z–A" }))
    await user.click(screen.getByRole("button", { name: "Toggle List View" }))
    first.unmount()
    const second = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    expect(screen.getByLabelText<HTMLInputElement>("Filter definitions").value).toBe("")
    expect(results()[0]).toBe("Item 41")
    await user.click(screen.getByRole("button", { name: "Display options for definitions" }))
    expect((await screen.findByRole<HTMLInputElement>("switch", { name: "Group by parity" })).checked).toBe(false)
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Toggle List View" }).disabled).toBe(true)
    second.unmount()
    render(
      <CollectionPreferences username="bob">
        <Browser />
      </CollectionPreferences>,
    )
    expect(results()[0]).toBe("Item 2")
  })
  test("loads older preferences without grouping and safely ignores unavailable grouping values", () => {
    const key = `formpipe.collection.v1:${JSON.stringify([window.location.origin, "default", "alice"])}:popover-example`
    localStorage.setItem(key, JSON.stringify({ sort: "asc", view: "list" }))
    const first = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    expect(results()[0]).toBe("Item 2")
    first.unmount()
    localStorage.setItem(key, JSON.stringify({ sort: "asc", view: "list", groupBy: "removed-group" }))
    render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    expect(results()[0]).toBe("Item 1")
  })
})
