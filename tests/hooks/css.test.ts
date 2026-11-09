import { mergeClassMaps } from "../../src/lib/utils/css"

describe("mergeClassMaps", () => {
  it("combines base and override classes without losing unrelated slots or mutating inputs", () => {
    const base = { root: "base-root", label: "base-label" }
    const custom = { root: "custom-root", icon: "custom-icon" }
    expect(mergeClassMaps(base, custom)).toEqual({ root: "base-root custom-root", label: "base-label", icon: "custom-icon" })
    expect(base).toEqual({ root: "base-root", label: "base-label" })
    expect(custom).toEqual({ root: "custom-root", icon: "custom-icon" })
  })

  it("handles empty maps and missing optional slot classes", () => {
    expect(mergeClassMaps()).toEqual({})
    expect(mergeClassMaps({ root: "base-root" }, {}, { root: undefined }, { root: "custom-root" })).toEqual({ root: "base-root custom-root" })
  })
})
