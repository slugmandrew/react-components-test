import cx from "clsx"

export type ClassMap = Record<string, string | undefined>

export function mergeClassMaps(...maps: ClassMap[]): ClassMap {
  const merged: ClassMap = {}
  for (const map of maps) {
    for (const key of Object.keys(map)) {
      merged[key] = cx(merged[key], map[key])
    }
  }
  return merged
}
