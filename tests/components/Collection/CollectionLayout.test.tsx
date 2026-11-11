import { useCollection } from "../../../src/lib/hooks/useCollection"
import { SectionHeader } from "../../../src/lib/components/SectionHeader/SectionHeader"
import { FC, useState } from "react"
import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { CollectionLayout, CollectionLayoutProps } from "../../../src/lib/components/Collection/Collection"
import { BaseItem } from "components/BaseItem/BaseItem"
import { CollectionFilter, CollectionSortControl, CollectionViewControl } from "../../../src/lib/components/Collection/CollectionControls"
import { FormpipeMantineProvider } from "../../../src/lib/main"
import { render } from "./render"

type Item = { id: string; label: string }
const items: Item[] = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
]

const feedback = { label: "items", query: "", count: 2, total: 2, setQuery: vi.fn() }

const EditableItem: FC<{ item: Item }> = ({ item }) => {
  const [value, setValue] = useState(item.label)
  return <input aria-label={item.id} value={value} onChange={(event) => setValue(event.currentTarget.value)} />
}

describe("CollectionLayout", () => {
  test("uses the controller view to choose exactly one renderer, forwards actions and renders only supplied visible items", async () => {
    const open = vi.fn()
    const edit = vi.fn()
    const renderGridItem = vi.fn((item: Item) => <button onClick={() => open(item.id)}>{item.label} card</button>)
    const renderListItem = vi.fn((item: Item) => <button onClick={() => edit(item.id)}>{item.label} row</button>)
    const props = { getKey: (item: Item) => item.id, renderGridItem, renderListItem }
    const { rerender } = render(<CollectionLayout {...feedback} items={items.slice(0, 1)} view={"grid"} {...props} />)
    expect(renderListItem).not.toHaveBeenCalled()
    expect(screen.queryByText(/Beta/)).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Alpha card" }))
    expect(open).toHaveBeenCalledWith("a")
    renderGridItem.mockClear()
    rerender(
      <FormpipeMantineProvider>
        <CollectionLayout {...feedback} items={items.slice(0, 1)} view={"list"} {...props} />
      </FormpipeMantineProvider>,
    )
    expect(renderGridItem).not.toHaveBeenCalled()
    expect(screen.queryByText("Alpha card")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Alpha row" }))
    expect(edit).toHaveBeenCalledWith("a")
    expect(open).toHaveBeenCalledTimes(1)
  })

  test.each(["grid", "list"] as const)("keeps item identity when the order changes in %s view", async (view) => {
    const props = {
      getKey: (item: Item) => item.id,
      renderGridItem: (item: Item) => <EditableItem item={item} />,
      renderListItem: (item: Item) => (
        <BaseItem type={"item"}>
          <EditableItem item={item} />
        </BaseItem>
      ),
    }
    const { rerender } = render(<CollectionLayout {...feedback} items={items} view={view} {...props} />)
    await userEvent.type(screen.getByRole("textbox", { name: "a" }), " edited")
    rerender(
      <FormpipeMantineProvider>
        <CollectionLayout {...feedback} items={[...items].reverse()} view={view} {...props} />
      </FormpipeMantineProvider>,
    )
    expect(screen.getAllByRole("textbox").map((input) => input.getAttribute("aria-label"))).toEqual(["b", "a"])
    expect(screen.getByRole("textbox", { name: "a" })).toHaveValue("Alpha edited")
    expect(screen.getByRole("textbox", { name: "b" })).toHaveValue("Beta")
  })

  test("renders the standard empty message without invoking item renderers", () => {
    const renderItem = vi.fn()
    render(
      <CollectionLayout<Item>
        {...feedback}
        count={0}
        total={0}
        items={[]}
        view={"list"}
        getKey={(item) => item.id}
        renderGridItem={renderItem}
        renderListItem={renderItem}
      />,
    )
    expect(renderItem).not.toHaveBeenCalled()
    expect(screen.getByText("No items yet.")).toBeVisible()
  })
})

test("standalone controls accept only their consumed fields", async () => {
  const setQuery = vi.fn()
  const setView = vi.fn()
  render(
    <>
      <CollectionFilter label={"items"} query={"alpha"} setQuery={setQuery} />
      <CollectionSortControl label={"items"} sort={"asc"} setSort={vi.fn()} />
      <CollectionViewControl label={"items"} view={"grid"} setView={setView} />
    </>,
  )
  expect(screen.getByRole("combobox", { name: "Sort items" })).toHaveValue("Label A–Z")
  await userEvent.click(screen.getByRole("button", { name: "Clear items filter" }))
  expect(setQuery).toHaveBeenCalledWith("")
  await userEvent.click(screen.getByRole("button", { name: "Toggle List View" }))
  expect(setView).toHaveBeenCalledWith("list")
})

type ResultsExampleProps = {
  source?: Item[]
  grouped?: boolean
  view?: "grid" | "list"
  renderGroupHeader?: CollectionLayoutProps<Item>["renderGroupHeader"]
}

const ResultsExample: FC<ResultsExampleProps> = ({ source = items, grouped = false, view = "grid", renderGroupHeader }) => {
  const collection = useCollection({
    label: "items",
    items: source,
    getLabel: (item) => item.label,
    getId: (item) => item.id,
    defaultView: view,
    defaultGroupBy: grouped ? "identity" : "none",
    groupings: [
      {
        value: "identity",
        label: "Identity",
        groups: items.map((item) => ({ key: item.id, label: `${item.label} group` })),
        getGroupKey: (item) => item.id,
      },
    ],
  })
  return (
    <>
      <header>
        <SectionHeader rightSection={[<CollectionFilter key={"filter"} {...collection} />]} />
      </header>
      <main>
        <CollectionLayout
          {...collection}
          renderGridItem={(item) => <p>{item.label}</p>}
          renderListItem={(item) => <p>{item.label}</p>}
          renderGroupHeader={renderGroupHeader}
        />
      </main>
    </>
  )
}

describe("collection result feedback", () => {
  test("places filtered counts above results, independently of the header filter", async () => {
    render(<ResultsExample />)
    const input = screen.getByRole("textbox", { name: "Filter items" })
    await userEvent.type(input, "Alpha")
    const main = within(screen.getByRole("main"))
    const status = main.getByRole("status")
    expect(status).toHaveTextContent("1 of 2 items")
    expect(status.compareDocumentPosition(main.getByText("Alpha")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(screen.getByRole("banner")).queryByRole("status")).toBeNull()
    expect(main.queryByText("Beta")).toBeNull()
    expect(screen.queryByText("No items yet.")).toBeNull()
  })

  test.each([false, true])("replaces items with one no-results message and clears the shared query (grouped: %s)", async (grouped) => {
    render(<ResultsExample grouped={grouped} />)
    const input = screen.getByRole("textbox", { name: "Filter items" })
    await userEvent.type(input, "no matches")
    const main = within(screen.getByRole("main"))
    expect(main.getAllByRole("status")).toHaveLength(1)
    expect(main.getByRole("status")).toHaveTextContent("0 of 2 items")
    expect(main.getByText("There are no items matching that search term.")).toBeVisible()
    expect(main.queryByText("Alpha")).toBeNull()
    expect(main.queryByText("Alpha group", { exact: true })).toBeNull()
    expect(main.queryByText("No items yet.")).toBeNull()
    const clear = main.getByRole("button", { name: "Clear filter" })
    clear.focus()
    await userEvent.keyboard("{Enter}")
    expect(input).toHaveValue("")
    expect(main.queryByRole("status")).toBeNull()
    expect(main.getByText("Alpha")).toBeVisible()
    expect(main.getByText("Beta")).toBeVisible()
    if (grouped) expect(main.getByText("Alpha group", { exact: true })).toBeVisible()
  })

  test("announces one global count for multiple groups and omits empty group headings", async () => {
    render(<ResultsExample grouped />)
    const input = screen.getByRole("textbox", { name: "Filter items" })
    await userEvent.type(input, "a")
    expect(screen.getAllByRole("status")).toHaveLength(1)
    expect(screen.getByRole("status")).toHaveTextContent("2 of 2 items")
    expect(screen.getAllByText(/^(Alpha|Beta) group$/)).toHaveLength(2)
    await userEvent.type(input, "lpha")
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 items")
    expect(screen.getAllByText(/^(Alpha|Beta) group$/)).toHaveLength(1)
    expect(screen.getByText("Alpha group", { exact: true })).toBeVisible()
  })

  test.each([false, true])("shows the standard empty-source message before and during search (grouped: %s)", async (grouped) => {
    render(<ResultsExample source={[]} grouped={grouped} />)
    const main = within(screen.getByRole("main"))
    expect(main.getByText("No items yet.")).toBeVisible()
    const input = screen.getByRole("textbox", { name: "Filter items" })
    await userEvent.type(input, "missing")
    expect(main.getByText("No items yet.")).toBeVisible()
    expect(main.queryByRole("status")).toBeNull()
    expect(main.queryByRole("button")).toBeNull()
    expect(main.queryByText("No Results Found")).toBeNull()
    expect(main.queryByRole("heading")).toBeNull()
    await userEvent.clear(input)
    expect(main.getByText("No items yet.")).toBeVisible()
  })

  test("treats whitespace as an unfiltered collection", async () => {
    render(<ResultsExample />)
    await userEvent.type(screen.getByRole("textbox", { name: "Filter items" }), "   ")
    expect(screen.queryByRole("status")).toBeNull()
    expect(screen.getByText("Alpha")).toBeVisible()
    expect(screen.getByText("Beta")).toBeVisible()
  })
})

describe("automatic collection group presentation", () => {
  test.each(["grid", "list"] as const)("renders default headings and each item once in %s view", (view) => {
    render(<ResultsExample grouped view={view} />)
    expect(screen.getAllByText(/^(Alpha|Beta) group$/).map((heading) => heading.textContent)).toEqual(["Alpha group", "Beta group"])
    expect(screen.getAllByText("Alpha")).toHaveLength(1)
    expect(screen.getAllByText("Beta")).toHaveLength(1)
  })

  test("allows custom headings to use group metadata and counts", () => {
    render(
      <ResultsExample
        grouped
        renderGroupHeader={(group) => (
          <h2>
            {group.label}: {group.items.length} visible / {group.count} matches
          </h2>
        )}
      />,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Alpha group: 1 visible / 1 matches" })).toBeVisible()
    expect(screen.getByRole("heading", { level: 2, name: "Beta group: 1 visible / 1 matches" })).toBeVisible()
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull()
  })

  test("allows custom group headers to be omitted", () => {
    render(<ResultsExample grouped renderGroupHeader={() => null} />)
    expect(screen.queryByRole("heading")).toBeNull()
    expect(screen.getByText("Alpha")).toBeVisible()
    expect(screen.getByText("Beta")).toBeVisible()
  })
})
