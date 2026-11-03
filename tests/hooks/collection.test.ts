import {
  clampCollectionPage,
  compareCollectionItems,
  filterCollectionTree,
  matchesCollectionItem,
  namedCollection,
  userCollection,
} from "../../src/lib/utils/collection"
import { describe, expect, test } from "vitest"

describe("collection presentation", () => {
  test("sorts labels naturally in either direction without using the internal name as the primary label", () => {
    const items = [
      { label: "Invoice 10", name: "a" },
      { label: "invoice 2", name: "z" },
    ]
    expect([...items].sort((a, b) => compareCollectionItems(a, b, namedCollection, "asc")).map((item) => item.name)).toEqual(["z", "a"])
    expect([...items].sort((a, b) => compareCollectionItems(a, b, namedCollection, "desc")).map((item) => item.name)).toEqual(["a", "z"])
    expect(items[0].name).toBe("a")
  })
  test("breaks equal-label ties consistently by identity", () => {
    const a = { label: "Invoice", name: "a" },
      b = { label: "invoice", name: "b" }
    expect(compareCollectionItems(a, b, namedCollection, "asc")).toBeLessThan(0)
    expect(compareCollectionItems(a, b, namedCollection, "desc")).toBeLessThan(0)
  })
  test("trims a literal query and matches label or name without changing source values", () => {
    const item = { label: "Invoice", name: "ERP-2" }
    expect(matchesCollectionItem(item, " erp-2 ", namedCollection)).toBe(true)
    expect(matchesCollectionItem(item, "INVOICE", namedCollection)).toBe(true)
    expect(matchesCollectionItem(item, ".*", namedCollection)).toBe(false)
    expect(matchesCollectionItem(item, "  ", namedCollection)).toBe(true)
  })
  test("matches a user's full name as well as username", () => {
    expect(matchesCollectionItem({ username: "jsmith", fullName: "Jane Smith" }, "jane", userCollection)).toBe(true)
    expect(matchesCollectionItem({ username: "jsmith" }, "JSMITH", userCollection)).toBe(true)
  })
  test.each([
    [0, 41, 20, 1],
    [3, 41, 20, 3],
    [4, 41, 20, 3],
    [3, 20, 20, 1],
    [3, 0, 20, 1],
  ])("clamps page %s for %s items of size %s to %s", (page, count, size, expected) => {
    expect(clampCollectionPage(page, count, size)).toBe(expected)
  })
  test("retains ancestor context without retaining unrelated siblings or mutating the full tree", () => {
    type Node = { label: string; children: Node[] }
    const tree: Node[] = [
      {
        label: "Finance",
        children: [
          { label: "Payables", children: [] },
          { label: "Receivables", children: [] },
        ],
      },
    ]
    const result = filterCollectionTree(
      tree,
      (item) => item.label === "Payables",
      (a, b) => a.label.localeCompare(b.label),
    )
    expect(result).toEqual([{ label: "Finance", children: [{ label: "Payables", children: [] }] }])
    expect(tree[0].children).toHaveLength(2)
  })
})
