import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, test, vi } from "vitest"
import { CollectionOptions, useCollection } from "../../src/lib/hooks/useCollection"
import { namedCollection } from "../../src/lib/utils/collection"

type Item = { name: string; label: string; group: number }
const items: Item[] = [
  { name: "ten", label: "Item 10", group: 0 },
  { name: "two", label: "Item 2", group: 1 },
  { name: "one", label: "Item 1", group: 0 },
  { name: "three", label: "Item 3", group: 1 },
  { name: "four", label: "Item 4", group: 1 },
]
const options: CollectionOptions<Item> = {
  label: "items",
  items,
  ...namedCollection,
  pageSize: 2,
  defaultView: "list",
  groupings: [
    { value: "group", label: "Group", getGroupOrder: (item) => item.group },
    { value: "reverse-group", label: "Reverse group", getGroupOrder: (item) => -item.group },
  ],
  defaultGroupBy: "group",
}

afterEach(() => vi.restoreAllMocks())

describe("useCollection lifecycle", () => {
  test("keeps all browsing state local, retains it on rerender and resets it on remount without storage", () => {
    const read = vi.spyOn(Storage.prototype, "getItem")
    const write = vi.spyOn(Storage.prototype, "setItem")
    const first = renderHook((props) => useCollection(props), { initialProps: options })
    act(() => {
      first.result.current.setQuery("item")
      first.result.current.setSort("desc")
      first.result.current.setView("grid")
      first.result.current.setGroupBy("reverse-group")
    })
    act(() => first.result.current.setPage(2))
    first.rerender({ ...options, label: "renamed items", items: [...items], defaultView: "grid", defaultGroupBy: "none" })
    expect(first.result.current).toMatchObject({ query: "item", sort: "desc", view: "grid", groupBy: "reverse-group", page: 2, label: "renamed items" })
    first.unmount()
    const second = renderHook(() => useCollection(options))
    expect(second.result.current).toMatchObject({ query: "", sort: "asc", view: "list", groupBy: "group", page: 1 })
    expect(read).not.toHaveBeenCalled()
    expect(write).not.toHaveBeenCalled()
  })

  test("keeps two mounted controllers independent", () => {
    const first = renderHook(() => useCollection(options))
    const second = renderHook(() => useCollection(options))
    act(() => first.result.current.setQuery("ten"))
    expect(first.result.current.items.map((item) => item.name)).toEqual(["ten"])
    expect(second.result.current.query).toBe("")
    expect(second.result.current.count).toBe(5)
  })

  test("groups before pagination, sorts naturally within groups and leaves source data untouched", () => {
    const original = structuredClone(items)
    const { result } = renderHook(() => useCollection(options))
    expect(result.current.items.map((item) => item.name)).toEqual(["one", "ten"])
    act(() => result.current.setSort("desc"))
    expect(result.current.items.map((item) => item.name)).toEqual(["ten", "one"])
    act(() => result.current.setPage(2))
    expect(result.current.items.map((item) => item.name)).toEqual(["four", "three"])
    act(() => result.current.setGroupBy("reverse-group"))
    expect(result.current.page).toBe(1)
    expect(result.current.items.map((item) => item.name)).toEqual(["four", "three"])
    act(() => result.current.setQuery("one"))
    expect(result.current.filteredItems.map((item) => item.name)).toEqual(["one"])
    expect(items).toEqual(original)
  })

  test("supports fixed grouping when there are no selectable groups", () => {
    const { result } = renderHook(() => useCollection({ ...options, groupings: [], getGroupOrder: (item) => item.group }))
    act(() => result.current.setSort("desc"))
    expect(result.current.items.map((item) => item.name)).toEqual(["ten", "one"])
  })

  test("ignores unavailable grouping choices and defaults", () => {
    const { result, rerender } = renderHook((props) => useCollection(props), { initialProps: { ...options, defaultGroupBy: "missing" } })
    expect(result.current.groupBy).toBe("none")
    act(() => result.current.setGroupBy("group"))
    expect(result.current.groupBy).toBe("group")
    rerender({ ...options, defaultGroupBy: "missing", groupings: options.groupings?.filter((group) => group.value !== "group") })
    expect(result.current.groupBy).toBe("none")
    expect(result.current.items.map((item) => item.name)).toEqual(["one", "two"])
    act(() => result.current.setGroupBy("missing"))
    expect(result.current.groupBy).toBe("none")
  })

  test.each(["query", "sort", "grouping"] as const)("%s changes reset the current page", (change) => {
    const { result } = renderHook(() => useCollection(options))
    act(() => result.current.setPage(3))
    act(() => {
      if (change === "query") result.current.setQuery("item")
      if (change === "sort") result.current.setSort("desc")
      if (change === "grouping") result.current.setGroupBy("none")
    })
    expect(result.current.page).toBe(1)
  })

  test("view changes retain the current page and explicit page requests are clamped", () => {
    const { result } = renderHook(() => useCollection(options))
    act(() => result.current.setPage(99))
    expect(result.current.page).toBe(3)
    act(() => result.current.setView("grid"))
    expect(result.current.page).toBe(3)
    act(() => result.current.setPage(0))
    expect(result.current.page).toBe(1)
  })

  test.each([{ smaller: items.slice(0, 3) }, { smaller: [] }])("commits the clamped page after data shrinks, even if later restored", ({ smaller }) => {
    const { result, rerender } = renderHook((data) => useCollection({ ...options, items: data }), { initialProps: items })
    act(() => result.current.setPage(3))
    rerender(smaller)
    const expected = smaller.length ? 2 : 1
    expect(result.current.page).toBe(expected)
    rerender(items)
    expect(result.current.page).toBe(expected)
  })

  test("shows every matching item without pagination and exposes matching and label comparison", () => {
    const { result } = renderHook(() => useCollection({ ...options, pageSize: undefined }))
    act(() => result.current.setPage(3))
    expect(result.current.page).toBe(1)
    expect(result.current.pages).toBe(1)
    expect(result.current.items).toHaveLength(5)
    act(() => result.current.setQuery(" ten "))
    expect(result.current.matches(items[0])).toBe(true)
    expect(result.current.matches(items[1])).toBe(false)
    expect(result.current.compare(items[1], items[0])).toBeLessThan(0)
    expect(result.current.items).toEqual([items[0]])
  })
})
