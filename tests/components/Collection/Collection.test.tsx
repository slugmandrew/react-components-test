import { SectionHeader } from "../../../src/lib/components/SectionHeader/SectionHeader"
import { CheckboxCard, FormpipeMantineProvider } from "../../../src/lib/main"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CollectionLayout, CollectionPagination } from "../../../src/lib/components/Collection/Collection"
import { CollectionDisplayOptions, CollectionFilter } from "../../../src/lib/components/Collection/CollectionControls"
import { CollectionGrouping, useCollection } from "../../../src/lib/hooks/useCollection"
import { FC, useState } from "react"
import { render } from "./render"
import { CollectionView, namedCollection } from "../../../src/lib/utils/collection"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const items = Array.from({ length: 41 }, (_, i) => ({ name: `item-${i + 1}`, label: `Item ${i + 1}` }))
type BrowserProps = {
  data?: typeof items
  unpaged?: boolean
  views?: boolean
  defaultView?: CollectionView
  groupings?: CollectionGrouping<(typeof items)[number]>[]
}

const Browser: FC<BrowserProps> = ({ data = items, groupings, unpaged = false, views = true, defaultView }) => {
  const collection = useCollection({
    label: "definitions",
    items: data,
    ...namedCollection,
    pageSize: unpaged ? undefined : 20,
    groupings,
    defaultGroupBy: groupings?.[0]?.value,
    defaultView,
  })
  return (
    <>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} views={views} />]}
      />
      <CollectionLayout
        {...collection}
        renderGridItem={(item) => <div data-testid={"grid-item"}>{item.label}</div>}
        renderListItem={(item) => <div data-testid={"list-item"}>{item.label}</div>}
      />
      <CollectionPagination {...collection} />
    </>
  )
}

async function showOptions(user: ReturnType<typeof userEvent.setup>) {
  const trigger = screen.getByRole("button", { name: "Display options for definitions" })
  if (trigger.getAttribute("aria-expanded") !== "true") await user.click(trigger)
  await screen.findByRole("dialog", { name: "Display options for definitions" })
}

async function sortDescending(user: ReturnType<typeof userEvent.setup>) {
  await showOptions(user)
  await user.click(screen.getByRole("combobox", { name: "Sort definitions" }))
  await user.click(await screen.findByRole("option", { name: "Label Z–A" }))
  await user.keyboard("{Escape}")
}

describe("collection browsing", () => {
  beforeEach(() => {
    // Floating UI needs viewport geometry; jsdom does not perform layout.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 40))
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1024)
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(768)
  })
  afterEach(() => vi.restoreAllMocks())
  test("shows the full collection by default, including matches beyond the former page boundary", async () => {
    const user = userEvent.setup()
    render(<Browser unpaged />)
    expect(screen.getAllByText(/^Item \d+$/)).toHaveLength(41)
    expect(screen.queryByLabelText("Collection pages")).toBeNull()
    await user.type(screen.getByLabelText("Filter definitions"), "item-41")
    expect(screen.getByText("Item 41")).toBeTruthy()
    expect(screen.queryByText("Item 1")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Clear definitions filter" }))
    expect(screen.getAllByText(/^Item \d+$/)).toHaveLength(41)
  })
  test("reaches the final page, resets for a filter, and retains the query while switching views", async () => {
    const user = userEvent.setup()
    render(<Browser />)
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(screen.getByText("Item 41")).toBeTruthy()
    expect(screen.queryByText("Item 1")).toBeNull()
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    expect(screen.getByRole("status").textContent).toBe("11 of 41 definitions")
    await showOptions(user)
    await user.click(await screen.findByRole("button", { name: "Toggle List View" }))
    expect(screen.getByLabelText<HTMLInputElement>("Filter definitions").value).toBe("item-2")
    expect(screen.getByText("Item 2")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Toggle List View" }).getAttribute("aria-pressed")).toBe("true")
  })
  test("sorts the entire collection before paging and keeps the input focused during typing", async () => {
    const user = userEvent.setup()
    render(<Browser />)
    await sortDescending(user)
    expect(screen.getByText("Item 41")).toBeTruthy()
    expect(screen.queryByText("Item 1")).toBeNull()
    const input = screen.getByLabelText("Filter definitions")
    await user.type(input, " no match ")
    expect(document.activeElement).toBe(input)
    expect(screen.getByText("There are no definitions matching that search term.")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Clear filter" }))
    expect(screen.getByText("Item 41")).toBeTruthy()
  })
  test("preserves group order when reversing labels and paginates after grouping", async () => {
    const user = userEvent.setup()
    render(
      <Browser
        groupings={[
          {
            value: "parity",
            label: "Parity",
            groups: [
              { key: "0", label: "Even" },
              { key: "1", label: "Odd" },
            ],
            getGroupKey: (item) => String(Number(item.name.split("-")[1]) % 2),
          },
        ]}
      />,
    )
    await sortDescending(user)
    expect(screen.getByText("Item 40")).toBeTruthy()
    expect(screen.queryByText("Item 41")).toBeNull()
    await user.click(screen.getByRole("button", { name: "2" }))
    expect(screen.getByText("Item 41")).toBeTruthy()
    expect(screen.queryByText("Item 40")).toBeNull()
  })
  test("clamps the current page after data shrinks", async () => {
    const user = userEvent.setup()
    const result = render(<Browser />)
    await user.click(screen.getByRole("button", { name: "3" }))
    result.rerender(
      <FormpipeMantineProvider>
        <Browser data={items.slice(0, 3)} />
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Item 1")).toBeTruthy()
    expect(screen.getByText("Item 3")).toBeTruthy()
  })
  test("keeps selections across filtering, view changes and pagination", async () => {
    const user = userEvent.setup()
    const Selection: FC = () => {
      const [selected, setSelected] = useState(["item-1"])
      const collection = useCollection({ label: "definitions", items, ...namedCollection, pageSize: 20 })
      const renderItem = (item: (typeof items)[number]) => (
        <CheckboxCard
          label={item.label}
          checked={selected.includes(item.name)}
          onChange={(checked) => setSelected((current) => (checked ? [...current, item.name] : current.filter((name) => name !== item.name)))}
        />
      )
      return (
        <>
          <output aria-label={"Selection"}>{selected.join(",")}</output>
          <SectionHeader
            leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
            rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
          />
          <CollectionLayout {...collection} renderGridItem={renderItem} renderListItem={renderItem} />
          <CollectionPagination {...collection} />
        </>
      )
    }
    render(<Selection />)
    await user.type(screen.getByLabelText("Filter definitions"), "item-41")
    await user.click(screen.getByText("Item 41"))
    await showOptions(user)
    await user.click(await screen.findByRole("button", { name: "Toggle List View" }))
    expect(screen.getByLabelText("Selection").textContent).toBe("item-1,item-41")
    await user.click(screen.getByRole("button", { name: "Clear definitions filter" }))
    expect(screen.getByRole("checkbox", { name: "Item 1-CheckboxCard" }).getAttribute("aria-checked")).toBe("true")
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(screen.getByRole("checkbox", { name: "Item 41-CheckboxCard" }).getAttribute("aria-checked")).toBe("true")
  })
  test.each(["grid", "list"] as const)("hiding view controls keeps the controller's %s view", async (defaultView) => {
    const user = userEvent.setup()
    render(<Browser unpaged views={false} defaultView={defaultView} />)
    expect(screen.getAllByTestId(`${defaultView}-item`)).toHaveLength(41)
    await showOptions(user)
    expect(screen.queryByRole("button", { name: "Toggle Grid View" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Toggle List View" })).toBeNull()
    await sortDescending(user)
    expect(screen.getAllByTestId(`${defaultView}-item`)[0]).toHaveTextContent("Item 41")
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    expect(screen.getByRole("status")).toHaveTextContent("11 of 41 definitions")
  })
})
