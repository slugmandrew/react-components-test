import { CheckboxCard, FormpipeMantineProvider } from "../../../src/lib/main"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Collection, CollectionLayout, CollectionPagination, CollectionToolbar } from "../../../src/lib/components/Collection/Collection"
import { CollectionPreferences } from "../../../src/lib/components/Collection/CollectionPreferences"
import { useCollection } from "../../../src/lib/hooks/useCollection"
import { FC, useState } from "react"
import { render } from "./render"
import { namedCollection } from "../../../src/lib/utils/collection"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const items = Array.from({ length: 41 }, (_, i) => ({ name: `item-${i + 1}`, label: `Item ${i + 1}` }))
type BrowserProps = {
  data?: typeof items
  getGroupOrder?: (item: (typeof items)[number]) => number
}

const Browser: FC<BrowserProps> = ({ data = items, getGroupOrder }) => {
  const collection = useCollection({ label: "definitions", id: "example", items: data, ...namedCollection, pageSize: 20, getGroupOrder })
  return (
    <>
      <CollectionToolbar collection={collection} />
      <CollectionLayout view={collection.view}>
        {collection.items.map((item) => (
          <div key={item.name}>{item.label}</div>
        ))}
      </CollectionLayout>
      <CollectionPagination collection={collection} />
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
    localStorage.clear()
    // Floating UI needs viewport geometry; jsdom does not perform layout.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 40))
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1024)
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(768)
  })
  afterEach(() => vi.restoreAllMocks())
  test("shows the full collection by default, including matches beyond the former page boundary", async () => {
    const user = userEvent.setup()
    render(
      <Collection id="unpaged" items={items} {...namedCollection} label="definitions">
        {(visible) => visible.map((item) => <div key={item.name}>{item.label}</div>)}
      </Collection>,
    )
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
    render(<Browser getGroupOrder={(item) => Number(item.name.split("-")[1]) % 2} />)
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
      return (
        <>
          <output aria-label="Selection">{selected.join(",")}</output>
          <Collection id="selection" items={items} {...namedCollection} label="definitions" pageSize={20}>
            {(visible) =>
              visible.map((item) => (
                <CheckboxCard
                  key={item.name}
                  label={item.label}
                  checked={selected.includes(item.name)}
                  onChange={(checked) => setSelected((current) => (checked ? [...current, item.name] : current.filter((name) => name !== item.name)))}
                />
              ))
            }
          </Collection>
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
  test("remembers presentation per user without persisting filter text to storage", async () => {
    const user = userEvent.setup()
    const first = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    await showOptions(user)
    await user.click(await screen.findByRole("button", { name: "Toggle List View" }))
    expect(Object.values(localStorage).join("")).not.toContain("item-2")
    first.unmount()
    const second = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    await showOptions(user)
    expect(screen.getByRole("button", { name: "Toggle List View" }).getAttribute("aria-pressed")).toBe("true")
    expect(screen.getByLabelText<HTMLInputElement>("Filter definitions").value).toBe("")
    second.unmount()
    render(
      <CollectionPreferences username="bob">
        <Browser />
      </CollectionPreferences>,
    )
    await showOptions(user)
    expect(screen.getByRole("button", { name: "Toggle Grid View" }).getAttribute("aria-pressed")).toBe("true")
  })
  test("isolates preferences and resets transient state when the application changes", async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <CollectionPreferences username="alice" applicationId="first-app">
        <Browser />
      </CollectionPreferences>,
    )
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    await showOptions(user)
    await user.click(screen.getByRole("button", { name: "Toggle List View" }))
    rerender(
      <FormpipeMantineProvider>
        <CollectionPreferences username="alice" applicationId="second-app">
          <Browser />
        </CollectionPreferences>
      </FormpipeMantineProvider>,
    )
    expect(screen.getByLabelText<HTMLInputElement>("Filter definitions").value).toBe("")
    await showOptions(user)
    expect(screen.getByRole("button", { name: "Toggle Grid View" })).toHaveAttribute("aria-pressed", "true")
    rerender(
      <FormpipeMantineProvider>
        <CollectionPreferences username="alice" applicationId="first-app">
          <Browser />
        </CollectionPreferences>
      </FormpipeMantineProvider>,
    )
    await showOptions(user)
    expect(screen.getByRole("button", { name: "Toggle List View" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByLabelText<HTMLInputElement>("Filter definitions").value).toBe("")
  })
  test("keeps a fixed list layout despite a remembered grid view, with filtering and sorting available", async () => {
    const user = userEvent.setup()
    const first = render(
      <CollectionPreferences username="alice">
        <Browser />
      </CollectionPreferences>,
    )
    await showOptions(user)
    await user.click(await screen.findByRole("button", { name: "Toggle List View" }))
    await user.click(screen.getByRole("button", { name: "Toggle Grid View" }))
    first.unmount()
    render(
      <CollectionPreferences username="alice">
        <Collection id="example" items={items} {...namedCollection} label="definitions" views={false}>
          {(visible, view) => (
            <section aria-label={`Rendered ${view}`}>
              {visible.map((item) => (
                <div key={item.name}>{item.label}</div>
              ))}
            </section>
          )}
        </Collection>
      </CollectionPreferences>,
    )
    expect(screen.getByRole("region", { name: "Rendered list" })).toBeTruthy()
    await showOptions(user)
    expect(screen.queryByRole("button", { name: "Toggle Grid View" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Toggle List View" })).toBeNull()
    await sortDescending(user)
    expect(screen.getByText("Item 41")).toBeTruthy()
    await user.type(screen.getByLabelText("Filter definitions"), "item-2")
    expect(screen.getByRole("status").textContent).toBe("11 of 41 definitions")
  })
})
