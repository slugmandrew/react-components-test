import { ReactNode, StrictMode, useState } from "react"
import { fireEvent, screen, waitFor } from "@testing-library/react"
import { MantineProvider } from "@mantine/core"
import { PdfViewer } from "components/DocumentViewer/PdfViewer"
import { renderWithMantine as render } from "./renderWithMantine"
type PdfProxy = {
  numPages: number
  getPage: (pageNumber: number) => Promise<{ getTextContent: () => Promise<{ items: { str: string }[] }> }>
}

type PdfDocumentProps = {
  children: ReactNode
  file: Blob
  onLoadError: (error: Error) => void
  onLoadSuccess: (result: PdfProxy) => void
}

type PdfPageProps = {
  pageNumber: number
  width: number
  onRenderSuccess?: () => void
  onRenderError?: (error: Error) => void
  renderTextLayer: boolean
  customTextRenderer?: (item: { str: string; itemIndex: number; pageNumber: number }) => string
}

const pageText = (pageNumber: number): string => mocks.pageTexts[pageNumber - 1] ?? mocks.pageTexts[0] ?? ""

const mocks = vi.hoisted(() => ({
  pdfPageCount: 3,
  getPage: vi.fn<PdfProxy["getPage"]>(),
  pageTexts: ["Pension statement"],
  toast: vi.fn(),
}))

vi.mock("react-pdf", () => ({
  Document: ({ children, file, onLoadError, onLoadSuccess }: PdfDocumentProps) => (
    <section data-testid="pdf-document" data-content-type={file.type}>
      <button
        onClick={() =>
          onLoadSuccess({
            numPages: mocks.pdfPageCount,
            getPage: mocks.getPage,
          })
        }>
        Finish loading PDF
      </button>
      <button onClick={() => onLoadError(new Error("Unreadable PDF"))}>Fail loading PDF</button>
      {children}
    </section>
  ),
  Page: ({ pageNumber, width, renderTextLayer, customTextRenderer, onRenderSuccess, onRenderError }: PdfPageProps) => (
    <output
      data-testid="pdf-canvas"
      data-page-number={pageNumber}
      data-width={width}
      data-text-layer={renderTextLayer}
      data-highlight-html={customTextRenderer?.({ str: "Pension statement", itemIndex: 0, pageNumber })}>
      <button onClick={onRenderSuccess}>Finish rendering page {pageNumber}</button>
      <button onClick={() => onRenderError?.(new Error("Page render failed"))}>Fail rendering page {pageNumber}</button>
      {renderTextLayer && customTextRenderer && (
        // Render the highlighted text so match navigation can find the <mark> elements, as react-pdf would.
        <span
          className="react-pdf__Page__textContent"
          dangerouslySetInnerHTML={{ __html: customTextRenderer({ str: pageText(pageNumber), itemIndex: 0, pageNumber }) }}
        />
      )}
    </output>
  ),
  pdfjs: { GlobalWorkerOptions: { workerSrc: "" } },
}))

vi.mock("../../src/lib/hooks/useToast", () => ({ useToast: () => ({ toast: mocks.toast }) }))
beforeEach(() => {
  vi.clearAllMocks()
  mocks.pdfPageCount = 3
  mocks.pageTexts = ["Pension statement"]
  mocks.getPage.mockImplementation((pageNumber) => Promise.resolve({ getTextContent: () => Promise.resolve({ items: [{ str: pageText(pageNumber) }] }) }))
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => vi.restoreAllMocks())
function renderPdf({ width = 600 } = {}) {
  return render(<PdfViewer data={new Blob(["pdf"])} width={width} />)
}
describe("PdfViewer", () => {
  test("requests controlled navigation without changing the parent's selection or responding to scrolling", () => {
    const onPageNumberChange = vi.fn()
    render(<PdfViewer data={new Blob(["pdf"])} width={600} paging={{ pageNumber: 2, onPageNumberChange }} />)
    expect(screen.queryByTestId("pdf-canvas")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 2" }))
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(onPageNumberChange).toHaveBeenCalledExactlyOnceWith(3)
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument()

    const viewport = screen.getByRole("region", { name: "PDF pages" })
    viewport.scrollTop = 200
    fireEvent.scroll(viewport)
    expect(viewport.scrollTop).toBe(200)
    expect(onPageNumberChange).toHaveBeenCalledTimes(1)
  })

  test.each([
    [8, 3],
    [0, 1],
    [-2, 1],
    [2.9, 2],
    [NaN, 1],
    [Infinity, 1],
  ])("corrects controlled page %s to %s only after loading, without repeated notifications", (requested, corrected) => {
    const data = new Blob(["pdf"])
    const onPageNumberChange = vi.fn()
    const preview = () => (
      <StrictMode>
        <MantineProvider>
          <PdfViewer data={data} width={600} paging={{ pageNumber: requested, onPageNumberChange: (page) => onPageNumberChange(page) }} />
        </MantineProvider>
      </StrictMode>
    )
    const { rerender } = render(preview())
    expect(onPageNumberChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-page-number", String(corrected))
    expect(onPageNumberChange).toHaveBeenCalledExactlyOnceWith(corrected)
    rerender(preview())
    expect(onPageNumberChange).toHaveBeenCalledTimes(1)
  })

  test("preserves controlled selection across new PDFs and corrects it when the document becomes shorter", () => {
    const onPageNumberChange = vi.fn()
    const preview = (data: Blob) => (
      <MantineProvider>
        <PdfViewer data={data} width={600} paging={{ pageNumber: 3, onPageNumberChange }} />
      </MantineProvider>
    )
    const { rerender } = render(preview(new Blob(["first"])))
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 3" }))
    expect(onPageNumberChange).not.toHaveBeenCalled()

    rerender(preview(new Blob(["second"])))
    expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "true")
    expect(onPageNumberChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-page-number", "3")
    expect(onPageNumberChange).not.toHaveBeenCalled()

    mocks.pdfPageCount = 2
    rerender(preview(new Blob(["shorter"])))
    expect(onPageNumberChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    expect(onPageNumberChange).toHaveBeenCalledExactlyOnceWith(2)
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-page-number", "2")
  })

  test("reports rendering errors on a controlled page other than page one", () => {
    const onLoadError = vi.fn()
    render(<PdfViewer data={new Blob(["pdf"])} width={600} onLoadError={onLoadError} paging={{ pageNumber: 2, onPageNumberChange: vi.fn() }} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Fail rendering page 2" }))
    expect(onLoadError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ message: "Page render failed" }))
    expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "false")
  })

  test("shares search navigation with controlled selection without overriding subsequent external navigation", async () => {
    mocks.pageTexts = ["", "payment", "payment"]
    const data = new Blob(["pdf"])
    const ControlledPreview = () => {
      const [pageNumber, setPageNumber] = useState(1)
      return (
        <>
          <button onClick={() => setPageNumber(3)}>Select last page</button>
          <PdfViewer data={data} width={600} highlightTerms={["payment"]} paging={{ pageNumber, onPageNumberChange: (page) => setPageNumber(page) }} />
        </>
      )
    }
    render(<ControlledPreview />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    expect(await screen.findByText("2 matches")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Next match" }))
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-page-number", "2")
    expect(screen.getByText("Match 1 of 2")).toBeInTheDocument()

    const viewport = screen.getByRole("region", { name: "PDF pages" })
    viewport.scrollTop = 200
    fireEvent.click(screen.getByRole("button", { name: "Select last page" }))
    expect(screen.getByTestId("pdf-canvas")).toHaveAttribute("data-page-number", "3")
    expect(viewport.scrollTop).toBe(0)
  })

  test("fits the usable scroll width rather than overflowing behind the scrollbar", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(517)
    renderPdf({ width: 600 })
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("517")
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("646.25")
    fireEvent.click(screen.getByRole("button", { name: "Fit width" }))
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("517")
  })

  test("tracks scrolling pages with a toolbar before the scrolling document", () => {
    renderPdf()
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    const viewport = screen.getByRole("region", { name: "PDF pages" })
    const toolbar = screen.getByRole("toolbar", { name: "PDF controls" })
    expect(toolbar.compareDocumentPosition(viewport) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 600, 600))
    vi.spyOn(screen.getByLabelText("PDF page 1"), "getBoundingClientRect").mockReturnValue(new DOMRect(0, -900, 600, 800))
    vi.spyOn(screen.getByLabelText("PDF page 2"), "getBoundingClientRect").mockReturnValue(new DOMRect(0, -84, 600, 800))
    viewport.scrollTop = 900
    fireEvent.scroll(viewport)
    expect(screen.getByText("Page 2 of 3")).toBeTruthy()
    expect(screen.getByTestId("pdf-canvas").dataset.pageNumber).toBe("2")
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }))
    expect(viewport.scrollTop).toBe(0)
    expect(screen.getByText("Page 1 of 3")).toBeTruthy()
  })

  test("zooms PDF pages within limits, preserves highlights and resets to fit width", async () => {
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["pension"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    // Let the asynchronous match count settle before the synchronous zoom assertions.
    expect(await screen.findByText("3 matches")).toBeTruthy()
    const zoomIn = screen.getByRole<HTMLButtonElement>("button", { name: "Zoom in" })
    const zoomOut = screen.getByRole<HTMLButtonElement>("button", { name: "Zoom out" })
    fireEvent.click(zoomIn)
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("750")
    expect(screen.getByTestId("pdf-canvas").dataset.highlightHtml).toBe('<mark data-pdf-match="0">Pension</mark> statement')
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("750")
    for (let i = 0; i < 8; i++) fireEvent.click(zoomIn)
    expect(zoomIn.disabled).toBe(true)
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("1200")
    for (let i = 0; i < 8; i++) fireEvent.click(zoomOut)
    expect(zoomOut.disabled).toBe(true)
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("300")
    fireEvent.click(screen.getByRole("button", { name: "Fit width" }))
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("600")
  })

  test("resets PDF zoom when a different file is opened and follows preview width", () => {
    const file = new Blob(["pdf"])
    const { rerender } = render(<PdfViewer data={file} width={600} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    rerender(
      <MantineProvider>
        <PdfViewer data={file} width={800} />
      </MantineProvider>,
    )
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("1000")
    rerender(
      <MantineProvider>
        <PdfViewer data={new Blob(["another PDF"])} width={800} />
      </MantineProvider>,
    )
    expect(screen.getByTestId("pdf-canvas").dataset.width).toBe("800")
  })

  test("optionally highlights search words and lets the user hide them", () => {
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["pension"]} />)
    expect(screen.getByTestId("pdf-canvas").dataset.highlightHtml).toBe("<mark>Pension</mark> statement")
    expect(screen.getByTestId("pdf-canvas").dataset.textLayer).toBe("true")
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Highlight search words" }))
    expect(screen.getByTestId("pdf-canvas").dataset.textLayer).toBe("true")
    expect(screen.getByTestId("pdf-canvas").dataset.highlightHtml).toBeUndefined()
  })

  test("keeps text selectable in ordinary previews without a highlight control", () => {
    renderPdf()
    expect(screen.getByTestId("pdf-canvas").dataset.textLayer).toBe("true")
    expect(screen.queryByRole("button", { name: "Highlight search words" })).toBeNull()
  })

  test("counts matches across pages and steps through them with next and previous", async () => {
    mocks.pageTexts = ["payment payment", "payment", ""]
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["payment"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))

    expect(await screen.findByText("3 matches")).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous match" }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next match" }).disabled).toBe(false)

    fireEvent.click(screen.getByRole("button", { name: "Next match" }))
    expect(screen.getByText("Match 1 of 3")).toBeTruthy()

    // Browsing away must not prevent the next match on the same target page from being mounted.
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByTestId("pdf-canvas").dataset.pageNumber).toBe("2")
    fireEvent.click(screen.getByRole("button", { name: "Next match" }))
    expect(screen.getByTestId("pdf-canvas").dataset.pageNumber).toBe("1")
    fireEvent.click(screen.getByRole("button", { name: "Next match" }))
    expect(screen.getByText("Match 3 of 3")).toBeTruthy()
    // The third match lives on page 2, so navigating there brings that page into view.
    expect(screen.getByTestId("pdf-canvas").dataset.pageNumber).toBe("2")
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next match" }).disabled).toBe(true)

    fireEvent.click(screen.getByRole("button", { name: "Previous match" }))
    expect(screen.getByText("Match 2 of 3")).toBeTruthy()
    expect(screen.getByTestId("pdf-canvas").dataset.pageNumber).toBe("1")
  })

  test("shows a settled error when PDF text cannot be scanned", async () => {
    mocks.getPage.mockRejectedValue(new Error("Unreadable page"))
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["pension"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))

    expect(await screen.findByText("Unable to count matches")).toBeTruthy()
    expect(screen.queryByText("Searching…")).toBeNull()
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next match" }).disabled).toBe(true)
    expect(screen.getByTestId("pdf-canvas").dataset.highlightHtml).toBe("<mark>Pension</mark> statement")
  })

  test("does not recount unchanged search words after rerendering", async () => {
    const file = new Blob(["pdf"])
    const { rerender } = render(<PdfViewer data={file} width={600} highlightTerms={["pension"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    expect(await screen.findByText("3 matches")).toBeTruthy()
    rerender(
      <MantineProvider>
        <PdfViewer data={file} width={700} highlightTerms={["PENSION", "pension"]} />
      </MantineProvider>,
    )
    expect(screen.getByText("3 matches")).toBeTruthy()
    expect(mocks.getPage).toHaveBeenCalledTimes(3)
  })

  test("discards a pending scan when the preview changes", async () => {
    let finishPage: ((page: Awaited<ReturnType<PdfProxy["getPage"]>>) => void) | undefined
    mocks.getPage.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishPage = resolve
        }),
    )
    const { rerender } = render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["pension"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
    expect(screen.getByText("Searching…")).toBeTruthy()
    rerender(
      <MantineProvider>
        <PdfViewer data={new Blob(["another PDF"])} width={600} highlightTerms={["pension"]} />
      </MantineProvider>,
    )
    const getTextContent = vi.fn(() => Promise.resolve({ items: [{ str: "pension" }] }))
    finishPage?.({ getTextContent })
    await waitFor(() => expect(screen.queryByRole("group", { name: "Search matches" })).toBeNull())
    expect(getTextContent).not.toHaveBeenCalled()
    expect(mocks.getPage).toHaveBeenCalledTimes(1)
  })

  test("reports when the search words are not present in the document", async () => {
    mocks.pageTexts = ["nothing relevant here"]
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["payment"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))

    expect(await screen.findByText("No matches")).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next match" }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous match" }).disabled).toBe(true)
  })

  test("disables match navigation while highlighting is off and restores it when enabled", async () => {
    render(<PdfViewer data={new Blob(["pdf"])} width={600} highlightTerms={["pension"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
    fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))

    expect(await screen.findByText("3 matches")).toBeInTheDocument()
    const highlightToggle = screen.getByRole("button", { name: "Highlight search words" })
    const previousMatch = screen.getByRole("button", { name: "Previous match" })
    const nextMatch = screen.getByRole("button", { name: "Next match" })
    expect(highlightToggle).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(nextMatch)
    expect(screen.getByText("Match 1 of 3")).toBeInTheDocument()

    fireEvent.click(highlightToggle)
    expect(highlightToggle).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByRole("group", { name: "Search matches" })).toBeInTheDocument()
    expect(previousMatch).toBeDisabled()
    expect(nextMatch).toBeDisabled()
    expect(screen.getByTestId("pdf-canvas").dataset.highlightHtml).toBeUndefined()
    fireEvent.click(nextMatch)
    expect(screen.getByText("3 matches")).toBeInTheDocument()

    fireEvent.click(highlightToggle)
    expect(highlightToggle).toHaveAttribute("aria-pressed", "true")
    expect(nextMatch).toBeEnabled()
    fireEvent.click(nextMatch)
    expect(screen.getByText("Match 1 of 3")).toBeInTheDocument()
    fireEvent.click(nextMatch)
    expect(screen.getByText("Match 2 of 3")).toBeInTheDocument()
    expect(previousMatch).toBeEnabled()
  })
})
test("changing only the match type recounts and highlights complete phrases", async () => {
  mocks.pdfPageCount = 1
  mocks.pageTexts = ["pension other payment pension payment"]
  const file = new Blob(["pdf"])
  const { rerender } = render(<PdfViewer data={file} width={600} highlightTerms={["pension", "payment"]} highlightOperator={"ANY_WORD"} />)
  fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
  fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
  expect(await screen.findByText("4 matches")).toBeTruthy()
  rerender(
    <MantineProvider>
      <PdfViewer data={file} width={600} highlightTerms={["pension", "payment"]} highlightOperator={"EXACT_PHRASE"} />
    </MantineProvider>,
  )
  expect(await screen.findByText("1 match")).toBeTruthy()
  const marks = screen.getByTestId("pdf-canvas").querySelectorAll("mark")
  expect(marks).toHaveLength(1)
  expect(marks[0].textContent).toBe("pension payment")
  fireEvent.click(screen.getByRole("button", { name: "Next match" }))
  expect(screen.getByText("Match 1 of 1")).toBeTruthy()
})

test("keeps controls disabled until the first page renders, then resets loading for a new file", () => {
  const onLoadSuccess = vi.fn()
  const { rerender } = render(<PdfViewer data={new Blob(["first"])} width={600} onLoadSuccess={onLoadSuccess} />)
  const viewport = screen.getByRole("region", { name: "PDF pages" })
  expect(viewport).toHaveAttribute("aria-busy", "true")
  expect(screen.getByRole("button", { name: "Zoom in" })).toBeDisabled()
  fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
  expect(onLoadSuccess).toHaveBeenCalledOnce()
  expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled()
  expect(viewport).toHaveAttribute("aria-busy", "true")

  fireEvent.click(screen.getByRole("button", { name: "Finish rendering page 1" }))
  expect(viewport).toHaveAttribute("aria-busy", "false")
  expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled()
  expect(screen.queryByText("Loading document…")).not.toBeInTheDocument()

  rerender(
    <MantineProvider>
      <PdfViewer data={new Blob(["second"])} width={600} />
    </MantineProvider>,
  )
  expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "true")
  expect(screen.getByRole("button", { name: "Zoom in" })).toBeDisabled()
})

test("reports first-page render failures through the supplied callback and stops loading", () => {
  const onLoadError = vi.fn()
  render(<PdfViewer data={new Blob(["pdf"])} width={600} onLoadError={onLoadError} />)
  fireEvent.click(screen.getByRole("button", { name: "Finish loading PDF" }))
  fireEvent.click(screen.getByRole("button", { name: "Fail rendering page 1" }))
  expect(onLoadError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ message: "Page render failed" }))
  expect(mocks.toast).not.toHaveBeenCalled()
  expect(screen.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "false")
  expect(screen.getByRole("button", { name: "Zoom in" })).toBeDisabled()
  expect(screen.queryByText("Loading document…")).not.toBeInTheDocument()
})
