import { createRef, useState } from "react"
import { act, fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { renderWithMantine as render } from "./renderWithMantine"
import { LazyPdfPage } from "components/DocumentViewer/LazyPdfPage"

type MockPageProps = {
  onLoadSuccess: (page: { getViewport: () => { width: number; height: number } }) => void
  onRenderTextLayerSuccess: () => void
}

vi.mock("react-pdf", () => ({
  Page: ({ onLoadSuccess, onRenderTextLayerSuccess }: MockPageProps) => {
    const [textReady, setTextReady] = useState(false)
    return (
      <>
        <button onClick={() => onLoadSuccess({ getViewport: () => ({ width: 100, height: 200 }) })}>Rendered PDF page</button>
        <button onClick={() => setTextReady(true)}>Load text layer</button>
        {textReady && <mark data-pdf-match="0">payment</mark>}
        <button onClick={onRenderTextLayerSuccess}>Text layer rendered</button>
      </>
    )
  },
}))

let notifyVisibility: (visible: boolean) => void
const disconnect = vi.fn()
const options = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal(
    "IntersectionObserver",
    class implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = "600px 0px"
      readonly scrollMargin = "0px"
      readonly thresholds = [0]
      constructor(
        private readonly callback: IntersectionObserverCallback,
        configuration: IntersectionObserverInit,
      ) {
        options(configuration)
      }
      observe(target: Element) {
        notifyVisibility = (visible) => {
          const rect = new DOMRect(0, 0, 100, 200)
          this.callback(
            [
              {
                target,
                isIntersecting: visible,
                intersectionRatio: visible ? 1 : 0,
                time: 0,
                boundingClientRect: rect,
                intersectionRect: rect,
                rootBounds: rect,
              },
            ],
            this,
          )
        }
      }
      unobserve() {}
      disconnect = disconnect
      takeRecords(): IntersectionObserverEntry[] {
        return []
      }
    },
  )
})

afterEach(() => vi.unstubAllGlobals())

test("renders only near the viewport, remembers measured page height and releases distant canvases", () => {
  const root = createRef<HTMLDivElement>()
  const { unmount } = render(
    <div ref={root}>
      <LazyPdfPage pageNumber={2} width={600} active={false} scrollRoot={root} highlighting={false} renderText={({ str }) => str} />
    </div>,
  )
  expect(screen.queryByText("Rendered PDF page")).toBeNull()
  expect(options).toHaveBeenCalledWith({ root: root.current, rootMargin: "600px 0px" })
  act(() => notifyVisibility(true))
  fireEvent.click(screen.getByText("Rendered PDF page"))
  const slot = screen.getByLabelText("PDF page 2")
  expect(slot.style.height).toBe("1200px")
  act(() => notifyVisibility(false))
  expect(screen.queryByText("Rendered PDF page")).toBeNull()
  expect(slot.style.height).toBe("1200px")
  unmount()
  expect(disconnect).toHaveBeenCalledOnce()
})

test("renders a navigation target before its intersection notification arrives", () => {
  const root = createRef<HTMLDivElement>()
  render(
    <div ref={root}>
      <LazyPdfPage pageNumber={9} width={600} active scrollRoot={root} highlighting={false} renderText={({ str }) => str} />
    </div>,
  )
  expect(screen.getByText("Rendered PDF page")).toBeTruthy()
})

test("focuses a match when a delayed text layer finishes rendering", () => {
  const root = createRef<HTMLDivElement>()
  const scrollIntoView = vi.fn()
  render(
    <div ref={root}>
      <LazyPdfPage pageNumber={2} width={600} active scrollRoot={root} highlighting renderText={({ str }) => str} activeMatchIndex={0} />
    </div>,
  )
  fireEvent.click(screen.getByText("Load text layer"))
  const mark = screen.getByText("payment")
  mark.scrollIntoView = scrollIntoView
  expect(scrollIntoView).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText("Text layer rendered"))
  expect(scrollIntoView).toHaveBeenCalledWith({ block: "center" })
  expect(mark.className).toContain("activeMatch")
})
