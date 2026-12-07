import { ReactNode, StrictMode, useState } from "react"
import { ReactZoomPanPinchState } from "react-zoom-pan-pinch"
import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { DocumentViewer } from "components/DocumentViewer/DocumentViewer"
import { renderWithMantine } from "./renderWithMantine"

const mocks = vi.hoisted(() => ({
  pdfPageCount: 3,
  setTransform: vi.fn(),
  toast: vi.fn(),
  zoomIn: vi.fn(),
  zoomOut: vi.fn(),
}))

vi.mock("react-pdf", () => ({
  Document: ({
    children,
    file,
    onLoadError,
    onLoadSuccess,
  }: {
    children: ReactNode
    file: Blob
    onLoadError: (error: Error) => void
    onLoadSuccess: (result: { numPages: number }) => void
  }) => (
    <section data-testid="pdf-document" data-file-size={file.size}>
      <button onClick={() => onLoadSuccess({ numPages: mocks.pdfPageCount })}>Finish loading PDF</button>
      <button onClick={() => onLoadError(new Error("Unreadable PDF"))}>Fail loading PDF</button>
      {children}
    </section>
  ),
  Page: ({
    pageNumber,
    width,
    onRenderSuccess,
    onRenderError,
  }: {
    pageNumber: number
    width: number
    onRenderSuccess?: () => void
    onRenderError?: (error: Error) => void
  }) => (
    <div>
      <span data-testid="pdf-page" data-page-number={pageNumber} data-width={width} />
      <button onClick={onRenderSuccess}>Paint page {pageNumber}</button>
      <button onClick={() => onRenderError?.(new Error("Page rendering failed"))}>Fail painting page {pageNumber}</button>
    </div>
  ),
  pdfjs: { GlobalWorkerOptions: { workerSrc: "" } },
}))

vi.mock("../../src/lib/hooks/useToast", () => ({ useToast: () => ({ toast: mocks.toast }) }))

vi.mock("react-zoom-pan-pinch", () => ({
  TransformComponent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  TransformWrapper: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useTransformComponent: <T,>(selector: (context: { state: ReactZoomPanPinchState }) => T) =>
    selector({ state: { scale: 1, previousScale: 1, positionX: 0, positionY: 0 } }),
  useTransformInit: vi.fn(),
  useControls: () => ({
    setTransform: mocks.setTransform,
    instance: {
      wrapperComponent: { clientWidth: 720, clientHeight: 426 },
      contentComponent: { offsetWidth: 827, offsetHeight: 1171 },
    },
    zoomIn: mocks.zoomIn,
    zoomOut: mocks.zoomOut,
  }),
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.pdfPageCount = 3
  observedWidth = 720
  vi.stubGlobal("ResizeObserver", TestResizeObserver)
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({ width: observedWidth }) as DOMRect)
})
afterEach(() => vi.restoreAllMocks())
afterAll(() => vi.unstubAllGlobals())

let observedWidth = 720

class TestResizeObserver implements ResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  disconnect = vi.fn()
  observe = (target: Element) => this.callback([{ contentRect: { width: observedWidth } as DOMRectReadOnly, target } as ResizeObserverEntry], this)
  unobserve = vi.fn()
}

describe("DocumentViewer", () => {
  it("keeps image URLs live through Strict Mode replay, replacement, and reopening", () => {
    const liveUrls = new Set<string>()
    const createdUrls: string[] = []
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      const url = `blob:preview-${createdUrls.length}`
      createdUrls.push(url)
      liveUrls.add(url)
      return url
    })
    vi.spyOn(URL, "revokeObjectURL").mockImplementation((url) => {
      liveUrls.delete(url)
    })
    const first = new Blob(["first"], { type: "image/png" })
    const second = new Blob(["second"], { type: "image/png" })
    const preview = (data: Blob) => (
      <StrictMode>
        <MantineProvider env={"test"}>
          <DocumentViewer data={data} contentType={"image/png"} />
        </MantineProvider>
      </StrictMode>
    )
    const imageUrl = () => screen.getByAltText("A preview of the document").getAttribute("src")
    const { rerender, unmount } = render(preview(first))
    const firstUrl = imageUrl()
    expect(firstUrl).not.toBeNull()
    expect([...liveUrls]).toEqual([firstUrl])
    rerender(preview(first))
    expect(imageUrl()).toBe(firstUrl)
    rerender(preview(second))
    expect(imageUrl()).not.toBe(firstUrl)
    expect([...liveUrls]).toEqual([imageUrl()])
    unmount()
    expect(liveUrls.size).toBe(0)
    const reopened = render(preview(first))
    expect([...liveUrls]).toEqual([imageUrl()])
    reopened.unmount()
    expect(liveUrls.size).toBe(0)
  })

  it.each(["application/octet-stream", "IMAGE/BMP; charset=binary", "image/tiff"])('explains that "%s" cannot be previewed', (contentType) => {
    renderWithMantine(<DocumentViewer data={new Blob(["unsupported"])} contentType={contentType} />)

    expect(screen.getByRole("alert")).toHaveTextContent(/No preview available/i)
    expect(screen.getByRole("alert")).toHaveTextContent("No preview is available for files of this type.")
  })

  it.each(["image/png", "image/jpg", "image/jpeg", "image/gif", "image/x-icon", "image/vnd.microsoft.icon"])(
    'previews supported image type "%s"',
    (contentType) => {
      const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:document-preview")
      const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined)
      const data = new Blob(["image"], { type: contentType })

      const { unmount } = renderWithMantine(<DocumentViewer data={data} contentType={`${contentType}; charset=binary`} />)

      expect(screen.getByAltText("A preview of the document")).toHaveAttribute("src", "blob:document-preview")
      expect(createObjectURL).toHaveBeenCalledWith(data)

      fireEvent.click(screen.getByRole("button", { name: "Zoom out" }))
      fireEvent.click(screen.getByRole("button", { name: "Reset zoom" }))
      fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))

      expect(mocks.zoomOut).toHaveBeenCalledOnce()
      expect(mocks.setTransform).toHaveBeenCalledWith(0, 0, 720 / 827, 200)
      expect(mocks.zoomIn).toHaveBeenCalledOnce()

      unmount()
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:document-preview")
    },
  )

  it.each([
    ["text/html; charset=utf-8", '<script>alert("XSS")</script><a href="https://example.com">Safe text</a>'],
    ["image/svg+xml", '<svg onload="alert(1)"><a xlink:href="https://example.com"><text>Safe SVG</text></a></svg>'],
  ])('sanitises and isolates markup for "%s"', async (contentType, markup) => {
    renderWithMantine(<DocumentViewer data={new Blob([markup], { type: contentType })} contentType={contentType} />)

    const iframe = screen.getByTitle("Document preview") as HTMLIFrameElement
    expect(iframe).toHaveAttribute("sandbox", "allow-same-origin")

    await waitFor(() => expect(iframe.contentDocument?.body.textContent).toContain("Safe"))
    expect(iframe.contentDocument?.querySelector("script")).toBeNull()
    expect(iframe.contentDocument?.querySelector("[onload]")).toBeNull()
    expect(iframe.contentDocument?.querySelector("[href], [xlink\\:href]")).toBeNull()
  })

  it("pretty-prints valid XML as inert text", async () => {
    const xml = '<?xml version="1.0"?><root><item id="1">value</item><empty /></root>'
    renderWithMantine(<DocumentViewer data={new Blob([xml])} contentType="application/vnd.formpipe+xml; charset=utf-8" />)

    const preview = await screen.findByLabelText("XML document preview")
    expect(preview.textContent).toBe('<?xml version="1.0"?>\n<root>\n  <item id="1">value</item>\n  <empty/>\n</root>')
    expect(preview.querySelector("root")).toBeNull()
  })

  it("escapes XML values and preserves comments while pretty-printing mixed content", async () => {
    const xml = '<root title="&quot;&amp;"><!--note--><child>Tom &amp; Jerry</child> tail &amp; more</root>'
    renderWithMantine(<DocumentViewer data={new Blob([xml])} contentType="application/xml" />)

    const preview = await screen.findByLabelText("XML document preview")
    expect(preview.textContent).toBe('<root title="&quot;&amp;">\n  <!--note-->\n  <child>Tom &amp; Jerry</child>\n  tail &amp; more\n</root>')
  })

  it("shows malformed XML unchanged and explains empty XML", async () => {
    const malformed = "<root><item></root>"
    const { rerender } = renderWithMantine(<DocumentViewer data={new Blob([malformed])} contentType="text/xml" />)

    expect(await screen.findByLabelText("XML document preview")).toHaveTextContent(malformed)

    rerender(
      <MantineProvider env="test">
        <DocumentViewer data={new Blob(["   "])} contentType="application/xml" />
      </MantineProvider>,
    )
    expect(await screen.findByRole("alert")).toHaveTextContent("The XML document is empty.")
  })

  it.each(["text/html", "application/xml"])('shows a read error for "%s"', async (contentType) => {
    vi.spyOn(FileReader.prototype, "readAsText").mockImplementation(function (this: FileReader) {
      this.onerror?.(new ProgressEvent("error") as ProgressEvent<FileReader>)
    })

    renderWithMantine(<DocumentViewer data={new Blob(["unreadable"])} contentType={contentType} />)

    expect(await screen.findByRole("alert")).toHaveTextContent("The document could not be read.")
  })

  it("sizes a PDF to its container and pages through it", async () => {
    const onPdfLoadSuccess = vi.fn()
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf; charset=binary" onPdfLoadSuccess={onPdfLoadSuccess} />)

    expect(await screen.findByTestId("pdf-page", {}, { timeout: 5_000 })).toHaveAttribute("data-width", "720")
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Paint page 1" }))

    expect(onPdfLoadSuccess).toHaveBeenCalledOnce()
    expect(onPdfLoadSuccess).toHaveBeenCalledWith({ pageCount: 3 })
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled()
  })

  it("shares single-page selection with an external controller", async () => {
    const data = new Blob(["pdf"])
    const ControlledPreview = () => {
      const [pageNumber, setPageNumber] = useState(2)
      return (
        <>
          <button onClick={() => setPageNumber(1)}>Select first page</button>
          <output aria-label="Selected page">{pageNumber}</output>
          <DocumentViewer data={data} contentType="application/pdf" paging={{ pageNumber, onPageNumberChange: setPageNumber }} />
        </>
      )
    }
    renderWithMantine(<ControlledPreview />)
    fireEvent.click(await screen.findByRole("button", { name: "Finish loading PDF" }))
    expect(screen.getAllByTestId("pdf-page")).toHaveLength(1)
    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-page-number", "2")
    fireEvent.click(screen.getByRole("button", { name: "Paint page 2" }))
    expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "false")

    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByLabelText("Selected page")).toHaveTextContent("3")
    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-page-number", "3")
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Previous page" }))
    expect(screen.getByLabelText("Selected page")).toHaveTextContent("2")
    fireEvent.click(screen.getByRole("button", { name: "Select first page" }))
    expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-page-number", "1")
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled()
  })

  it("keeps the toolbar stable and shows loading until the first page is painted", async () => {
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" />)
    const toolbar = await screen.findByRole("toolbar", { name: "PDF controls" })
    expect(screen.getByRole("status")).toHaveTextContent("Loading document…")
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Zoom in" })).toBeDisabled()
    expect(screen.getByText("Page — of —")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "true")
    fireEvent.click(screen.getByRole("button", { name: "Paint page 1" }))
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(screen.getByRole("toolbar", { name: "PDF controls" })).toBe(toolbar)
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled()
    expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "false")
  })

  it("stops loading when the first page cannot be painted", async () => {
    const onPdfLoadError = vi.fn()
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" onPdfLoadError={onPdfLoadError} />)
    await screen.findByRole("button", { name: "Finish loading PDF" })
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Fail painting page 1" }))
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    expect(onPdfLoadError).toHaveBeenCalledWith(expect.objectContaining({ message: "Page rendering failed" }))
  })

  it("waits for a positive container width before rendering a PDF page", async () => {
    observedWidth = 0
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" />)

    expect(screen.queryByTestId("pdf-page")).not.toBeInTheDocument()
  })

  it("disables both PDF controls for a single-page document", async () => {
    mocks.pdfPageCount = 1
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" />)

    await screen.findByTestId("pdf-page", {}, { timeout: 5_000 })
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Paint page 1" }))

    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled()
  })

  it("uses the supplied PDF error callback instead of a toast", async () => {
    const onPdfLoadError = vi.fn()
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" onPdfLoadError={onPdfLoadError} />)

    await screen.findByTestId("pdf-page", {}, { timeout: 5_000 })
    fireEvent.click(screen.getByRole("button", { name: "Fail loading PDF" }))

    expect(onPdfLoadError).toHaveBeenCalledWith(expect.objectContaining({ message: "Unreadable PDF" }))
    expect(mocks.toast).not.toHaveBeenCalled()
  })

  it("shows an error toast when PDF loading fails without a callback", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1_788_000_000_000)
    renderWithMantine(<DocumentViewer data={new Blob(["pdf"])} contentType="application/pdf" />)

    await screen.findByTestId("pdf-page", {}, { timeout: 5_000 })
    fireEvent.click(screen.getByRole("button", { name: "Fail loading PDF" }))

    expect(mocks.toast).toHaveBeenCalledWith({
      id: "error-loading-pdf-1788000000000",
      message: "An error occurred while loading the PDF",
      timestamp: 1_788_000_000_000,
      title: "Error loading PDF",
      variant: "error",
    })
  })

  it("resets PDF paging when the document changes", async () => {
    const { rerender } = renderWithMantine(<DocumentViewer data={new Blob(["first"])} contentType="application/pdf" />)
    await screen.findByTestId("pdf-page", {}, { timeout: 5_000 })
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Paint page 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <DocumentViewer data={new Blob(["second"])} contentType="application/pdf" />
      </MantineProvider>,
    )

    await waitFor(() => expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-page-number", "1"))
    expect(screen.queryByText(/1 of/)).not.toBeInTheDocument()
  })
})
