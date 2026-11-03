import { beforeEach, afterEach, vi } from "vitest"
import { ReactNode } from "react"
import { render as testingRender } from "@testing-library/react"
import { FormpipeMantineProvider } from "../../../src/lib/components/FormpipeMantineProvider/FormpipeMantineProvider"

/** Renders collection tests in the same theme provider required by consumers. */
export const render = (node: ReactNode) => testingRender(<FormpipeMantineProvider>{node}</FormpipeMantineProvider>)

// jsdom has no layout observer; browser stories exercise real element sizing.
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() })
})
afterEach(() => vi.unstubAllGlobals())
