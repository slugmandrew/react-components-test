import { ReactNode, useEffect } from "react"
import { act, fireEvent, screen } from "@testing-library/react"
import { ImageViewer } from "components/DocumentViewer/ImageViewer"
import { renderWithMantine } from "./renderWithMantine"

const mocks = vi.hoisted(() => ({
  setTransform: vi.fn(),
  zoomIn: vi.fn(),
  zoomOut: vi.fn(),
  scale: 1,
  viewport: { clientWidth: 720, clientHeight: 426 },
  content: { offsetWidth: 827, offsetHeight: 1171 },
}))
const instance = { wrapperComponent: mocks.viewport, contentComponent: mocks.content }
vi.mock("react-zoom-pan-pinch", () => ({
  TransformComponent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  TransformWrapper: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useControls: () => ({ instance, setTransform: mocks.setTransform, zoomIn: mocks.zoomIn, zoomOut: mocks.zoomOut }),
  useTransformComponent: (selector: (context: { state: { scale: number } }) => number) => selector({ state: { scale: mocks.scale } }),
  useTransformInit: (callback: (context: { instance: typeof instance }) => (() => void) | undefined) => {
    useEffect(() => callback({ instance }), [])
  },
}))

const observers: TestResizeObserver[] = []
class TestResizeObserver {
  constructor(readonly callback: () => void) {
    observers.push(this)
  }
  observe = vi.fn()
  disconnect = vi.fn()
  unobserve = vi.fn()
}
const frames = new Map<number, FrameRequestCallback>()
const flushFrames = () =>
  act(() => {
    const pending = [...frames.values()]
    frames.clear()
    pending.forEach((callback) => callback(0))
  })
beforeEach(() => {
  vi.clearAllMocks()
  observers.length = 0
  frames.clear()
  mocks.scale = 1
  Object.assign(mocks.viewport, { clientWidth: 720, clientHeight: 426 })
  Object.assign(mocks.content, { offsetWidth: 827, offsetHeight: 1171 })
  vi.stubGlobal("ResizeObserver", TestResizeObserver)
  let frameId = 0
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++frameId, callback)
    return frameId
  })
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id))
})
afterEach(() => vi.unstubAllGlobals())

describe("ImageViewer sizing", () => {
  it("fits a tall scan to width, refits on resize, and releases pending work on unmount", () => {
    const { unmount } = renderWithMantine(<ImageViewer data={new Blob(["scan"])} />)
    const observer = observers[0]
    expect(observer.observe).toHaveBeenCalledWith(mocks.viewport)
    expect(observer.observe).toHaveBeenCalledWith(mocks.content)
    flushFrames()
    expect(mocks.setTransform).toHaveBeenLastCalledWith(0, 0, 720 / 827, 0)
    mocks.viewport.clientWidth = 400
    observer.callback()
    observer.callback()
    expect(frames.size).toBe(1)
    flushFrames()
    expect(mocks.setTransform).toHaveBeenLastCalledWith(0, 0, 400 / 827, 0)
    observer.callback()
    unmount()
    expect(observer.disconnect).toHaveBeenCalledOnce()
    expect(frames.size).toBe(0)
  })

  it("centres a small image at native size and restores it after zooming", () => {
    Object.assign(mocks.content, { offsetWidth: 100, offsetHeight: 50 })
    renderWithMantine(<ImageViewer data={new Blob(["logo"])} />)
    flushFrames()
    expect(mocks.setTransform).toHaveBeenLastCalledWith(310, 188, 1, 0)
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(mocks.zoomIn).toHaveBeenCalledWith(0.2)
    fireEvent.click(screen.getByRole("button", { name: "Reset zoom" }))
    expect(mocks.setTransform).toHaveBeenLastCalledWith(310, 188, 1, 200)
  })

  it("waits for measurable image and viewport dimensions", () => {
    mocks.content.offsetWidth = 0
    renderWithMantine(<ImageViewer data={new Blob(["image"])} />)
    flushFrames()
    expect(mocks.setTransform).not.toHaveBeenCalled()
    mocks.content.offsetWidth = 827
    mocks.viewport.clientWidth = 0
    observers[0].callback()
    flushFrames()
    expect(mocks.setTransform).not.toHaveBeenCalled()
    mocks.viewport.clientWidth = 720
    observers[0].callback()
    flushFrames()
    expect(mocks.setTransform).toHaveBeenCalledOnce()
  })

  it.each([
    [0.1, "Zoom out", "Zoom in"],
    [8, "Zoom in", "Zoom out"],
  ])("disables the appropriate control at scale %s", (scale, disabled, enabled) => {
    mocks.scale = scale
    renderWithMantine(<ImageViewer data={new Blob(["image"])} />)
    expect(screen.getByRole("button", { name: disabled })).toBeDisabled()
    expect(screen.getByRole("button", { name: enabled })).toBeEnabled()
    fireEvent.click(screen.getByRole("button", { name: disabled }))
    expect(mocks.zoomIn).not.toHaveBeenCalled()
    expect(mocks.zoomOut).not.toHaveBeenCalled()
  })
})
