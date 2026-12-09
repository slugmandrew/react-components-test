import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, test, vi } from "vitest"
import { CollectionOptions, useCollection } from "../../src/lib/hooks/useCollection"
import { COLLECTION_PREFERENCES_STORAGE_KEY } from "../../src/lib/hooks/useCollectionPreferencesStorage"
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
  batchSize: 2,
  defaultView: "list",
  groupings: [
    {
      value: "group",
      label: "Group",
      groups: [
        { key: "0", label: "First" },
        { key: "1", label: "Second" },
      ],
      getGroupKey: (item) => String(item.group),
    },
    {
      value: "reverse-group",
      label: "Reverse group",
      groups: [
        { key: "1", label: "Second" },
        { key: "0", label: "First" },
      ],
      getGroupKey: (item) => String(item.group),
    },
  ],
  defaultGroupBy: "group",
}

const storedPreferences = (): unknown => JSON.parse(window.localStorage.getItem(COLLECTION_PREFERENCES_STORAGE_KEY) ?? "null")
const storePreferences = (value: unknown) => window.localStorage.setItem(COLLECTION_PREFERENCES_STORAGE_KEY, JSON.stringify(value))

afterEach(() => vi.restoreAllMocks())

describe("useCollection saved preferences", () => {
  test("saves view, density and grouping in the shared shape and restores them on remount", () => {
    const first = renderHook(() => useCollection(options))
    act(() => {
      first.result.current.setView("grid")
      first.result.current.setDensity("compact")
      first.result.current.setGroupBy("reverse-group")
    })
    expect(first.result.current).toMatchObject({ view: "grid", density: "compact", groupBy: "reverse-group" })
    expect(storedPreferences()).toEqual({ defaultView: "grid", defaultDensity: "compact", defaultGroupings: { items: "reverse-group" } })
    first.unmount()
    const second = renderHook(() => useCollection(options))
    expect(second.result.current).toMatchObject({ view: "grid", density: "compact", groupBy: "reverse-group", query: "" })
  })

  test("uses saved preferences on the first render, ahead of the collection defaults", () => {
    storePreferences({ defaultView: "grid", defaultDensity: "compact", defaultGroupings: { items: "none" } })
    const views: string[] = []
    const { result } = renderHook(() => {
      const collection = useCollection(options)
      views.push(collection.view)
      return collection
    })
    expect(views[0]).toBe("grid")
    expect(result.current).toMatchObject({ view: "grid", density: "compact", groupBy: "none" })
    expect(result.current.groups).toBeUndefined()
  })

  test("shares view and density across collections but remembers grouping per label", () => {
    const users = renderHook(() => useCollection({ ...options, label: "users" }))
    const definitions = renderHook(() => useCollection({ ...options, label: "document definitions", defaultView: "grid" }))
    act(() => {
      users.result.current.setView("grid")
      users.result.current.setDensity("compact")
      users.result.current.setGroupBy("none")
    })
    expect(definitions.result.current).toMatchObject({ view: "grid", density: "compact", groupBy: "group" })
    act(() => definitions.result.current.setGroupBy("reverse-group"))
    expect(users.result.current.groupBy).toBe("none")
    expect(storedPreferences()).toEqual({
      defaultView: "grid",
      defaultDensity: "compact",
      defaultGroupings: { users: "none", "document definitions": "reverse-group" },
    })
  })

  test("falls back to what the collection allows without overwriting the saved preference", () => {
    storePreferences({ defaultView: "grid", defaultDensity: "compact", defaultGroupings: { items: "removed" } })
    const { result } = renderHook(() => useCollection({ ...options, availableViews: ["list"], availableDensities: ["regular"] }))
    expect(result.current).toMatchObject({ view: "list", density: "regular", groupBy: "group" })
    act(() => {
      result.current.setView("grid")
      result.current.setDensity("compact")
    })
    expect(result.current).toMatchObject({ view: "list", density: "regular" })
    expect(storedPreferences()).toEqual({ defaultView: "grid", defaultDensity: "compact", defaultGroupings: { items: "removed" } })
  })

  test.each([
    ["a null value", null],
    ["unknown values", { defaultView: "table", defaultDensity: 3, defaultGroupings: { constructor: "removed" } }],
    ["a label matching an inherited property", { defaultGroupings: {} }],
  ])("ignores %s in storage", (_, stored) => {
    storePreferences(stored)
    const { result } = renderHook(() => useCollection({ ...options, label: "constructor" }))
    expect(result.current).toMatchObject({ view: "list", density: "regular", groupBy: "group" })
    act(() => result.current.setGroupBy("reverse-group"))
    expect(result.current.groupBy).toBe("reverse-group")
  })
})

describe("useCollection lifecycle", () => {
  test("keeps query, sort and revealed items local, retains them on rerender and resets them on remount", () => {
    const first = renderHook((props) => useCollection(props), { initialProps: options })
    act(() => {
      first.result.current.setQuery("item")
      first.result.current.setSort("desc")
    })
    act(() => first.result.current.showMore())
    first.rerender({ ...options, items: [...items] })
    expect(first.result.current).toMatchObject({ query: "item", sort: "desc", remaining: 1 })
    expect(first.result.current.items).toHaveLength(4)
    first.unmount()
    const second = renderHook(() => useCollection(options))
    expect(second.result.current).toMatchObject({ query: "", sort: "asc", view: "list", groupBy: "group", remaining: 3 })
    expect(second.result.current.items).toHaveLength(2)
    expect(storedPreferences()).toEqual({})
  })

  test("keeps two mounted controllers independent", () => {
    const first = renderHook(() => useCollection(options))
    const second = renderHook(() => useCollection(options))
    act(() => first.result.current.setQuery("ten"))
    expect(first.result.current.items.map((item) => item.name)).toEqual(["ten"])
    expect(second.result.current.query).toBe("")
    expect(second.result.current.count).toBe(5)
  })

  test("groups before revealing a batch, sorts naturally within groups and leaves source data untouched", () => {
    const original = structuredClone(items)
    const { result } = renderHook(() => useCollection(options))
    expect(result.current.items.map((item) => item.name)).toEqual(["one", "ten"])
    act(() => result.current.setSort("desc"))
    expect(result.current.items.map((item) => item.name)).toEqual(["ten", "one"])
    act(() => result.current.showMore())
    expect(result.current.items.map((item) => item.name)).toEqual(["ten", "one", "four", "three"])
    act(() => result.current.setGroupBy("reverse-group"))
    expect(result.current.remaining).toBe(3)
    expect(result.current.items.map((item) => item.name)).toEqual(["four", "three"])
    act(() => result.current.setQuery("one"))
    expect(result.current.filteredItems.map((item) => item.name)).toEqual(["one"])
    expect(items).toEqual(original)
  })

  test("returns a flat collection when no grouping schemes are supplied", () => {
    const { result } = renderHook(() => useCollection({ ...options, groupings: undefined }))
    act(() => result.current.setSort("desc"))
    expect(result.current.items.map((item) => item.name)).toEqual(["ten", "four"])
    expect(result.current.groups).toBeUndefined()
    expect(result.current.getKey(items[0])).toBe("ten")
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

  test.each(["query", "sort", "grouping"] as const)("%s changes return to the first batch", (change) => {
    const { result } = renderHook(() => useCollection(options))
    act(() => result.current.showMore())
    act(() => result.current.showMore())
    expect(result.current.items).toHaveLength(5)
    act(() => {
      if (change === "query") result.current.setQuery("item")
      if (change === "sort") result.current.setSort("desc")
      if (change === "grouping") result.current.setGroupBy("none")
    })
    expect(result.current.items).toHaveLength(2)
    expect(result.current.remaining).toBe(3)
  })

  test("view and density changes keep the revealed items and showMore stops at the end", () => {
    const { result } = renderHook(() => useCollection(options))
    act(() => result.current.showMore())
    expect(result.current).toMatchObject({ count: 5, remaining: 1 })
    act(() => {
      result.current.setView("grid")
      result.current.setDensity("compact")
    })
    expect(result.current.items).toHaveLength(4)
    act(() => result.current.showMore())
    expect(result.current.items).toHaveLength(5)
    expect(result.current.remaining).toBe(0)
    act(() => result.current.showMore())
    expect(result.current.items).toHaveLength(5)
    expect(result.current.remaining).toBe(0)
  })

  test.each([{ smaller: items.slice(0, 3) }, { smaller: [] }])("keeps the revealed number while data shrinks and is later restored", ({ smaller }) => {
    const { result, rerender } = renderHook((data) => useCollection({ ...options, items: data }), { initialProps: items })
    act(() => result.current.showMore())
    rerender(smaller)
    expect(result.current.items).toHaveLength(smaller.length)
    expect(result.current.remaining).toBe(0)
    act(() => result.current.showMore())
    rerender(items)
    expect(result.current.items).toHaveLength(4)
    expect(result.current.remaining).toBe(1)
  })

  test("shows up to 100 matching items by default and exposes matching and label comparison", () => {
    const many = Array.from({ length: 101 }, (_, index) => ({ name: `many-${index}`, label: `Many ${index}`, group: 0 }))
    const large = renderHook(() => useCollection({ ...options, items: many, batchSize: undefined }))
    expect(large.result.current.items).toHaveLength(100)
    expect(large.result.current.remaining).toBe(1)
    large.unmount()
    const { result } = renderHook(() => useCollection({ ...options, batchSize: undefined }))
    expect(result.current.remaining).toBe(0)
    expect(result.current.items).toHaveLength(5)
    act(() => result.current.setQuery(" ten "))
    expect(result.current.matches(items[0])).toBe(true)
    expect(result.current.matches(items[1])).toBe(false)
    expect(result.current.compare(items[1], items[0])).toBeLessThan(0)
    expect(result.current.items).toEqual([items[0]])
  })
})

describe("derived collection groups", () => {
  test("partitions the revealed items across group boundaries and retains matching group counts", () => {
    const { result } = renderHook(() => useCollection({ ...options, batchSize: 3 }))
    expect(result.current.groups).toEqual([
      { key: "0", label: "First", items: [items[2], items[0]], count: 2 },
      { key: "1", label: "Second", items: [items[1]], count: 3 },
    ])
    expect(result.current.groups?.flatMap((group) => group.items)).toEqual(result.current.items)
    act(() => result.current.showMore())
    expect(result.current.groups).toEqual([
      { key: "0", label: "First", items: [items[2], items[0]], count: 2 },
      { key: "1", label: "Second", items: [items[1], items[3], items[4]], count: 3 },
    ])
    expect(result.current.items).toEqual([items[2], items[0], items[1], items[3], items[4]])
    act(() => result.current.setQuery("one"))
    expect(result.current.remaining).toBe(0)
    expect(result.current.groups).toEqual([{ key: "0", label: "First", items: [items[2]], count: 1 }])
    act(() => result.current.setQuery("absent"))
    expect(result.current.groups).toEqual([])
    expect(result.current.count).toBe(0)
  })

  test("turning grouping off returns matches in label order and returns to the first batch", () => {
    const { result } = renderHook(() => useCollection({ ...options, batchSize: 3 }))
    act(() => result.current.showMore())
    act(() => result.current.setGroupBy("none"))
    expect(result.current.groups).toBeUndefined()
    expect(result.current.remaining).toBe(2)
    expect(result.current.items).toEqual([items[2], items[1], items[3]])
    act(() => result.current.setGroupBy("group"))
    expect(result.current.groups?.map((group) => group.key)).toEqual(["0", "1"])
  })

  test("supports an explicitly declared catch-all group and classifies each matching item once", () => {
    const getGroupKey = vi.fn((item: Item) => (item.name === "ten" ? "priority" : "other"))
    const { result } = renderHook(() =>
      useCollection({
        ...options,
        batchSize: 3,
        groupings: [
          {
            value: "group",
            label: "Group",
            groups: [
              { key: "priority", label: "Priority" },
              { key: "other", label: "Other" },
              { key: "empty", label: "Empty" },
            ],
            getGroupKey,
          },
        ],
      }),
    )
    expect(getGroupKey).toHaveBeenCalledTimes(items.length)
    expect(result.current.groups).toEqual([
      { key: "priority", label: "Priority", items: [items[0]], count: 1 },
      { key: "other", label: "Other", items: [items[2], items[1]], count: 4 },
    ])
    expect(result.current.filteredItems).toEqual([items[0], items[2], items[1], items[3], items[4]])
    expect(result.current.count).toBe(items.length)
    act(() => result.current.showMore())
    expect(result.current.groups).toEqual([
      { key: "priority", label: "Priority", items: [items[0]], count: 1 },
      { key: "other", label: "Other", items: [items[2], items[1], items[3], items[4]], count: 4 },
    ])
  })

  test("rejects undeclared keys rather than silently inventing a group", () => {
    expect(() =>
      renderHook(() =>
        useCollection({
          ...options,
          groupings: [
            {
              value: "group",
              label: "Group",
              groups: [{ key: "known", label: "Known" }],
              getGroupKey: () => "unknown",
            },
          ],
        }),
      ),
    ).toThrow('Unknown collection group key "unknown" in grouping "group". Declare the group or update getGroupKey.')
  })

  test("allows empty group definitions for an empty collection but rejects unclassified items", () => {
    const emptyOptions: CollectionOptions<Item> = {
      ...options,
      items: [],
      groupings: [{ value: "group", label: "Group", groups: [], getGroupKey: (item) => String(item.group) }],
    }
    const { result } = renderHook(() => useCollection(emptyOptions))
    expect(result.current.groups).toEqual([])
    expect(() => renderHook(() => useCollection({ ...emptyOptions, items }))).toThrow('Unknown collection group key "0"')
  })

  test("recomputes membership, labels and order when the selected definition changes", () => {
    const { result, rerender } = renderHook((props) => useCollection(props), { initialProps: { ...options, batchSize: undefined } })
    rerender({
      ...options,
      batchSize: undefined,
      groupings: [
        {
          value: "group",
          label: "Group",
          groups: [
            { key: "1", label: "Priority" },
            { key: "0", label: "Remaining" },
          ],
          getGroupKey: (item) => (item.name === "ten" ? "1" : "0"),
        },
      ],
    })
    expect(result.current.groups).toEqual([
      { key: "1", label: "Priority", items: [items[0]], count: 1 },
      { key: "0", label: "Remaining", items: [items[2], items[1], items[3], items[4]], count: 4 },
    ])
    expect(result.current.filteredItems).toEqual(result.current.groups?.flatMap((group) => group.items))
  })

  test("keeps group keys stable when only the labels change", () => {
    const { result, rerender } = renderHook((props) => useCollection(props), { initialProps: options })
    rerender({
      ...options,
      groupings: options.groupings?.map((grouping) => ({
        ...grouping,
        groups: grouping.groups.map((group) => ({ ...group, label: `Renamed ${group.label}` })),
      })),
    })
    expect(result.current.groups).toEqual([{ key: "0", label: "Renamed First", items: [items[2], items[0]], count: 2 }])
  })

  test("rejects duplicate group keys rather than duplicating or dropping items", () => {
    expect(() =>
      renderHook(() =>
        useCollection({
          ...options,
          groupings: [
            {
              value: "group",
              label: "Group",
              groups: [
                { key: "0", label: "First" },
                { key: "0", label: "Duplicate" },
              ],
              getGroupKey: (item) => String(item.group),
            },
          ],
        }),
      ),
    ).toThrow("Collection group keys must be unique within a grouping.")
  })
})

test("density defaults to regular, changes without resetting browsing state or revealed items and outlives a remount", () => {
  const { result, rerender, unmount } = renderHook((props) => useCollection(props), { initialProps: options })
  expect(result.current.density).toBe("regular")
  act(() => {
    result.current.setQuery("item")
    result.current.setSort("desc")
  })
  act(() => {
    result.current.showMore()
    result.current.setDensity("compact")
  })
  expect(result.current).toMatchObject({ density: "compact", query: "item", sort: "desc", groupBy: "group", remaining: 1 })
  act(() => result.current.setView("grid"))
  rerender({ ...options, defaultDensity: "regular" })
  expect(result.current).toMatchObject({ density: "compact", view: "grid", remaining: 1 })
  act(() => result.current.setDensity("regular"))
  expect(result.current).toMatchObject({ density: "regular", remaining: 1 })
  unmount()
  const next = renderHook(() => useCollection({ ...options, defaultDensity: "compact" }))
  expect(next.result.current.density).toBe("regular")
})

describe("collection presentation choices", () => {
  test("allows both choices by default and honours allowed presentation defaults", () => {
    const { result } = renderHook(() => useCollection({ ...options, defaultView: "list", defaultDensity: "compact" }))
    expect(result.current).toMatchObject({
      availableViews: ["grid", "list"],
      availableDensities: ["regular", "compact"],
      view: "list",
      density: "compact",
    })
  })

  test.each(["grid", "list"] as const)("fixes the %s view and compact density, ignoring unavailable defaults and setters", (view) => {
    const { result } = renderHook(() =>
      useCollection({
        ...options,
        defaultView: view === "grid" ? "list" : "grid",
        defaultDensity: "regular",
        availableViews: [view],
        availableDensities: ["compact"],
      }),
    )
    act(() => {
      result.current.setQuery("item")
      result.current.setSort("desc")
      result.current.setView(view === "grid" ? "list" : "grid")
      result.current.setDensity("regular")
    })
    expect(result.current).toMatchObject({ view, density: "compact", query: "item", sort: "desc", groupBy: "group" })
  })

  test("applies changed restrictions immediately while remembering the preferred selection", () => {
    const { result, rerender } = renderHook((props) => useCollection(props), { initialProps: options })
    act(() => {
      result.current.setView("grid")
      result.current.setDensity("compact")
      result.current.showMore()
    })
    rerender({ ...options, availableViews: ["list"], availableDensities: ["regular"] })
    expect(result.current).toMatchObject({ view: "list", density: "regular", remaining: 1 })
    rerender(options)
    expect(result.current).toMatchObject({ view: "grid", density: "compact", remaining: 1 })
  })

  test.each(["availableViews", "availableDensities"] as const)("rejects an empty %s configuration", (key) => {
    expect(() => renderHook(() => useCollection({ ...options, [key]: [] }))).toThrow("Collection must allow at least one view and one density.")
  })
})
