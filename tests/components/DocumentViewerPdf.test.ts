import { getPdfPage, renderPageAtScale, type PdfPage } from "../../src/lib/main"

const mocks = vi.hoisted(() => ({
  getDocument: vi.fn(),
}))

vi.mock("react-pdf", () => ({
  pdfjs: {
    getDocument: mocks.getDocument,
    GlobalWorkerOptions: { workerSrc: "" },
  },
}))

describe("DocumentViewer PDF helpers", () => {
  beforeEach(() => vi.clearAllMocks())

  it("loads the requested page from a file", async () => {
    const page = { pageNumber: 2 }
    const getPage = vi.fn().mockResolvedValue(page)
    mocks.getDocument.mockReturnValue({ promise: Promise.resolve({ getPage }) })
    const arrayBuffer = new Uint8Array([1, 2, 3]).buffer
    const file = { arrayBuffer: vi.fn().mockResolvedValue(arrayBuffer) } as unknown as File

    await expect(getPdfPage(file, 2)).resolves.toBe(page)
    expect(file.arrayBuffer).toHaveBeenCalledOnce()
    expect(mocks.getDocument).toHaveBeenCalledWith(new Uint8Array(arrayBuffer))
    expect(getPage).toHaveBeenCalledWith(2)
  })

  it("renders a PDF page to a correctly sized canvas", async () => {
    const context = {} as CanvasRenderingContext2D
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context)
    const render = vi.fn().mockReturnValue({ promise: Promise.resolve() })
    const viewport = { height: 300, width: 200 }
    const page = { getViewport: vi.fn().mockReturnValue(viewport), render } as unknown as PdfPage

    const canvas = await renderPageAtScale(page, 1.5)

    expect(page.getViewport).toHaveBeenCalledWith({ scale: 1.5 })
    expect(canvas.width).toBe(200)
    expect(canvas.height).toBe(300)
    expect(render).toHaveBeenCalledWith({ canvas, canvasContext: context, viewport })
    getContext.mockRestore()
  })

  it("rejects rendering when the browser cannot create a canvas context", async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
    const page = { getViewport: vi.fn().mockReturnValue({ height: 10, width: 10 }), render: vi.fn() } as unknown as PdfPage

    await expect(renderPageAtScale(page, 1)).rejects.toThrow("Unable to create a 2D canvas context")
    expect(page.render).not.toHaveBeenCalled()
    getContext.mockRestore()
  })
})
