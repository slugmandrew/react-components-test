import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { DocumentViewer } from "./DocumentViewer"
import SearchablePDF from "../../../storybook/assets/searchable.pdf"
import DummyPDF from "../../../storybook/assets/dummy.pdf"
import DummySinglePagePDF from "../../../storybook/assets/dummySinglePage.pdf"
import DummyGIF from "../../../storybook/assets/dummy.gif"
import DummyICO from "../../../storybook/assets/Lasernet.ico"
import DummyJPEG from "../../../storybook/assets/Lasernet.jpeg"
import DummyJPG from "../../../storybook/assets/Lasernet.jpg"
import DummyPNG from "../../../storybook/assets/Lasernet.png"
import BurlingtonAdvice from "../../../storybook/assets/burlington-advice.png"
import DummyHTML from "../../../storybook/assets/dummy.html?raw"
import DummySVG from "../../../storybook/assets/Lasernet.svg?raw"
import classes from "./DocumentViewer.module.css"

const meta = {
  title: "Lasernet/DocumentViewer",
  component: DocumentViewer,
  args: {
    data: new Blob(),
    contentType: "application/octet-stream",
  },
  argTypes: {
    data: { control: false },
    contentType: { control: false },
    onPdfLoadError: { control: false },
    onPdfLoadSuccess: { control: false },
    paging: { control: false },
  },
  decorators: [
    (Story) => (
      <div
        data-testid="document-viewer-frame"
        style={{
          border: "1px solid var(--mantine-color-default-border)",
          boxSizing: "border-box",
          height: 480,
          margin: "0 auto",
          maxWidth: "100%",
          overflow: "hidden",
          resize: "both",
          width: 700,
        }}>
        <Story />
      </div>
    ),
  ],
  render: (args, { loaded }) => <DocumentViewer {...args} data={loaded.data instanceof Blob ? loaded.data : args.data} />,
} satisfies Meta<typeof DocumentViewer>

export default meta
type Story = StoryObj<typeof meta>

const blobLoader = (url: string) => async () => ({ data: await fetch(url).then((response) => response.blob()) })

export const PDF: Story = {
  args: { contentType: "application/pdf" },
  loaders: [blobLoader(DummyPDF)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const toolbar = within(await canvas.findByRole("toolbar", { name: "PDF controls" }))
    await expect(toolbar.findByText("Page 1 of 5", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
    await waitFor(() => expect(canvas.getByRole("button", { name: "Next page" })).toBeEnabled())
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }))
    await expect(toolbar.findByText("Page 2 of 5")).resolves.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Previous page" }))
    await expect(toolbar.findByText("Page 1 of 5")).resolves.toBeInTheDocument()
    const page = canvas.getByLabelText("PDF page 1")
    const initialWidth = page.getBoundingClientRect().width
    await userEvent.click(canvas.getByRole("button", { name: "Zoom in" }))
    await waitFor(() => expect(page.getBoundingClientRect().width).toBeGreaterThan(initialWidth))
    await userEvent.click(canvas.getByRole("button", { name: "Zoom out" }))
    await waitFor(() => expect(Math.abs(page.getBoundingClientRect().width - initialWidth)).toBeLessThan(1))
    await userEvent.click(canvas.getByRole("button", { name: "Zoom in" }))
    await waitFor(() => expect(page.getBoundingClientRect().width).toBeGreaterThan(initialWidth))
    await userEvent.click(canvas.getByRole("button", { name: "Fit width" }))
    await waitFor(() => expect(Math.abs(page.getBoundingClientRect().width - initialWidth)).toBeLessThan(1))
  },
}

export const ControlledPDF: Story = {
  args: { contentType: "application/pdf" },
  loaders: [blobLoader(DummyPDF)],
  render: function ControlledPreview(args, { loaded }) {
    const [pageNumber, setPageNumber] = useState(2)
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div role="group" aria-label="External page selection">
          {[1, 2, 3, 4, 5].map((page) => (
            <button key={page} aria-pressed={pageNumber === page} onClick={() => setPageNumber(page)}>
              Select page {page}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <DocumentViewer {...args} data={loaded.data} paging={{ pageNumber, onPageNumberChange: setPageNumber }} />
        </div>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const toolbar = within(await canvas.findByRole("toolbar", { name: "PDF controls" }))
    await waitFor(() => expect(canvas.getByRole("button", { name: "Next page" })).toBeEnabled(), { timeout: 15_000 })
    await expect(toolbar.getByText("Page 2 of 5")).toBeInTheDocument()
    await expect(canvas.getAllByLabelText(/^PDF page \d+$/)).toHaveLength(1)
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }))
    await expect(canvas.getByRole("button", { name: "Select page 3" })).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByLabelText("PDF page 3")).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Select page 1" }))
    await expect(toolbar.getByText("Page 1 of 5")).toBeInTheDocument()
    await expect(canvas.getByRole("button", { name: "Previous page" })).toBeDisabled()
    const viewport = canvas.getByRole("region", { name: "PDF pages" })
    await waitFor(() => expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight))
    viewport.scrollTop = 100
    viewport.dispatchEvent(new Event("scroll"))
    await expect(viewport.scrollTop).toBe(100)
    await expect(toolbar.getByText("Page 1 of 5")).toBeInTheDocument()
  },
}

export const PDFSinglePage: Story = {
  args: { contentType: "application/pdf" },
  loaders: [blobLoader(DummySinglePagePDF)],
  play: async ({ canvasElement }) => {
    const storyCanvas = within(canvasElement)
    await expect(storyCanvas.findByText("Page 1 of 1", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
    await waitFor(() => expect(storyCanvas.getByRole("region", { name: "PDF pages" })).toHaveAttribute("aria-busy", "false"))
    await expect(storyCanvas.getByRole("button", { name: "Previous page" })).toBeDisabled()
    await expect(storyCanvas.getByRole("button", { name: "Next page" })).toBeDisabled()

    const frame = storyCanvas.getByTestId("document-viewer-frame")
    const scrollArea = storyCanvas.getByRole("region", { name: "PDF pages" })
    const renderedPage = () => {
      const canvas = frame.querySelector("canvas")
      if (!canvas) throw new Error("Expected a rendered PDF canvas")
      return canvas
    }
    await waitFor(() => expect(scrollArea.scrollHeight).toBeGreaterThan(scrollArea.clientHeight))
    await expect(renderedPage().getBoundingClientRect().top).toBeGreaterThanOrEqual(scrollArea.getBoundingClientRect().top)

    scrollArea.scrollTop = 100
    scrollArea.dispatchEvent(new Event("scroll"))
    await expect(scrollArea.scrollTop).toBe(100)

    await waitFor(() => expect(renderedPage().getBoundingClientRect().width).toBeGreaterThan(600))
    const initialPageWidth = renderedPage().getBoundingClientRect().width
    frame.style.width = "480px"
    await waitFor(() => expect(renderedPage().getBoundingClientRect().width).toBeLessThan(initialPageWidth))
  },
}

export const PDFLoadFailed: Story = {
  args: { contentType: "application/pdf", data: new Blob(["Invalid PDF data"], { type: "application/pdf" }) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).findByText("Failed to load PDF file.", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
  },
}

export const HTML: Story = {
  args: { contentType: "text/html; charset=utf-8", data: new Blob([DummyHTML], { type: "text/html" }) },
  play: async ({ canvasElement }) => {
    const iframe = within(canvasElement).getByTitle("Document preview") as HTMLIFrameElement
    await waitFor(() => expect(iframe.contentDocument?.body.textContent?.trim()).not.toBe(""))
    await expect(iframe.contentDocument?.querySelector("script")).toBeNull()
  },
}

export const SVG: Story = {
  args: { contentType: "image/svg+xml", data: new Blob([DummySVG], { type: "image/svg+xml" }) },
  play: async ({ canvasElement }) => {
    const iframe = within(canvasElement).getByTitle("Document preview") as HTMLIFrameElement
    await waitFor(() => expect(iframe.contentDocument?.querySelector("svg")).toBeInTheDocument())
  },
}

export const XML: Story = {
  args: { contentType: "application/xml", data: new Blob(['<?xml version="1.0"?><jobs><job id="75337"><status>Ready</status></job></jobs>']) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).findByLabelText("XML document preview")).resolves.toHaveTextContent("Ready")
  },
}

export const MalformedXML: Story = {
  args: { contentType: "text/xml", data: new Blob(["<jobs><job></jobs>"]) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).findByLabelText("XML document preview")).resolves.toHaveTextContent("<jobs><job></jobs>")
  },
}

export const XMLMixedContent: Story = {
  args: {
    contentType: "application/xml",
    data: new Blob(['<root title="&quot;&amp;"> <!--note--><child>Tom &amp; Jerry</child> tail &amp; more<empty/></root>']),
  },
  play: async ({ canvasElement }) => {
    const preview = await within(canvasElement).findByLabelText("XML document preview")
    await expect(preview.textContent).toBe(
      '<root title="&quot;&amp;">\n  <!--note-->\n  <child>Tom &amp; Jerry</child>\n  tail &amp; more\n  <empty/>\n</root>',
    )
    await expect(preview.querySelector("root")).toBeNull()
  },
}

export const EmptyXML: Story = {
  args: { contentType: "application/xml", data: new Blob(["   "]) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).findByRole("alert")).resolves.toHaveTextContent("The XML document is empty.")
  },
}

const imageStory = (contentType: string, url: string): Story => ({
  args: { contentType },
  loaders: [blobLoader(url)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const image = await canvas.findByAltText("A preview of the document")
    const viewport = canvasElement.querySelector(".react-transform-wrapper")
    if (!(image instanceof HTMLImageElement) || !viewport) throw new Error("Expected the image and its viewport")
    const frame = canvas.getByTestId("document-viewer-frame")
    const toolbar = canvas.getByRole("toolbar", { name: "Image controls" })
    const fitButton = canvas.getByRole("button", { name: "Reset zoom" })

    const expectFittedImage = () => {
      const bounds = viewport.getBoundingClientRect()
      const picture = image.getBoundingClientRect()
      expect(image.naturalWidth).toBeGreaterThan(0)
      expect(bounds.height).toBeGreaterThan(0)
      expect(Math.abs(bounds.top - toolbar.getBoundingClientRect().bottom)).toBeLessThan(1)
      expect(bounds.bottom).toBeLessThanOrEqual(frame.getBoundingClientRect().bottom)
      expect(Math.abs(picture.left + picture.width / 2 - (bounds.left + bounds.width / 2))).toBeLessThan(1)
      const expectedTop = bounds.top + Math.max(0, (bounds.height - picture.height) / 2)
      expect(Math.abs(picture.top - expectedTop)).toBeLessThan(1)
      expect(picture.width).toBeLessThanOrEqual(bounds.width + 1)
      const fitScale = Math.min(1, bounds.width / image.naturalWidth)
      expect(Math.abs(picture.width - image.naturalWidth * fitScale)).toBeLessThan(1)
    }

    await waitFor(expectFittedImage)
    const fittedWidth = image.getBoundingClientRect().width
    if (image.getBoundingClientRect().height > viewport.getBoundingClientRect().height) {
      const initialTop = image.getBoundingClientRect().top
      viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: 80, bubbles: true, cancelable: true }))
      await waitFor(() => {
        expect(image.getBoundingClientRect().top).toBeLessThan(initialTop - 1)
        expect(Math.abs(image.getBoundingClientRect().width - fittedWidth)).toBeLessThan(1)
      })
      await userEvent.click(fitButton)
      await waitFor(expectFittedImage)
    }
    await userEvent.click(canvas.getByRole("button", { name: "Zoom in" }))
    // Wait for the zoom animation to finish before measuring wheel-only movement.
    await waitFor(async () => {
      const width = image.getBoundingClientRect().width
      expect(width).toBeGreaterThan(fittedWidth + 1)
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      expect(Math.abs(image.getBoundingClientRect().width - width)).toBeLessThan(0.01)
    })
    await expect(canvas.getByRole("button", { name: "Zoom in" })).toBeEnabled()
    if (image.getBoundingClientRect().width > viewport.getBoundingClientRect().width + 1) {
      const zoomed = image.getBoundingClientRect()
      viewport.dispatchEvent(new WheelEvent("wheel", { deltaX: 80, bubbles: true, cancelable: true }))
      await waitFor(() => {
        expect(image.getBoundingClientRect().left).toBeLessThan(zoomed.left - 1)
        expect(Math.abs(image.getBoundingClientRect().width - zoomed.width)).toBeLessThan(1)
      })
    }
    await userEvent.click(fitButton)
    await waitFor(() => {
      expectFittedImage()
      expect(Math.abs(image.getBoundingClientRect().width - fittedWidth)).toBeLessThan(1)
    })

    const originalWidth = frame.style.width
    const originalHeight = frame.style.height
    try {
      frame.style.width = "360px"
      frame.style.height = "240px"
      await waitFor(() => expect(viewport.getBoundingClientRect().width).toBeLessThan(360))
      await waitFor(expectFittedImage)
    } finally {
      frame.style.width = originalWidth
      frame.style.height = originalHeight
      await waitFor(expectFittedImage)
    }
  },
})

export const PNG = imageStory("image/png", DummyPNG)

/** Portrait customer scan using the default viewer size and automatic fit. */
export const CustomerScan = imageStory("image/png", BurlingtonAdvice)
export const JPG = imageStory("image/jpg", DummyJPG)
export const JPEG = imageStory("image/jpeg", DummyJPEG)
export const GIF = imageStory("image/gif", DummyGIF)
export const ICO = imageStory("image/x-icon", DummyICO)

const unsupportedStory = (contentType: string): Story => ({
  args: { contentType, data: new Blob(["unsupported"]) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("No preview is available for files of this type.")
  },
})

export const BMP = unsupportedStory("image/bmp")
export const TIFF = unsupportedStory("image/tiff")
export const Unsupported = unsupportedStory("application/octet-stream")

/** Twelve pages with one phrase split across two text items on every page. */
export const PDFContinuousScroll: Story = {
  args: { contentType: "application/pdf" },
  loaders: [blobLoader(SearchablePDF)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.findByText("Page 1 of 12", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
    const viewport = canvas.getByRole("region", { name: "PDF pages" })
    await waitFor(() => expect(viewport.querySelector(".react-pdf__Page__textContent")).not.toBeNull())
    await expect(viewport.querySelectorAll("[data-pdf-page]")).toHaveLength(12)
    await expect(viewport.querySelectorAll("canvas").length).toBeLessThan(12)
    const lastPage = canvas.getByLabelText("PDF page 12")
    lastPage.scrollIntoView({ block: "start" })
    await waitFor(() => expect(canvas.getByText("Page 12 of 12")).toBeInTheDocument())
    await waitFor(() => expect(lastPage.querySelector("canvas")).not.toBeNull())
    await waitFor(() => expect(canvas.getByLabelText("PDF page 1").querySelector("canvas")).toBeNull())
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled()
  },
}

export const PDFSearchHighlights: Story = {
  args: { contentType: "application/pdf", highlightTerms: ["pension"], highlightOperator: "ANY_WORD" },
  loaders: [blobLoader(SearchablePDF)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.findByText("24 matches", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
    await waitFor(() => expect(canvas.getByRole("button", { name: "Next match" })).toBeEnabled())
    await userEvent.click(canvas.getByRole("button", { name: "Next match" }))
    await waitFor(() => expect(canvasElement.querySelector(`mark.${classes.activeMatch}`)).not.toBeNull())
    await expect(canvas.getByText("Match 1 of 24")).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Highlight search words" }))
    await waitFor(() => expect(canvasElement.querySelector("mark")).toBeNull())
    await expect(canvasElement.querySelector(".react-pdf__Page__textContent")).not.toBeNull()
  },
}

export const PDFExactPhrase: Story = {
  args: { contentType: "application/pdf", highlightTerms: ["pension", "payment"], highlightOperator: "EXACT_PHRASE" },
  loaders: [blobLoader(SearchablePDF)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.findByText("12 matches", {}, { timeout: 15_000 })).resolves.toBeInTheDocument()
    await waitFor(() => expect(canvas.getByRole("button", { name: "Next match" })).toBeEnabled())
    await userEvent.click(canvas.getByRole("button", { name: "Next match" }))
    const firstPage = canvas.getByLabelText("PDF page 1")
    await waitFor(() => expect(firstPage.querySelectorAll(`mark.${classes.activeMatch}`)).toHaveLength(2))
    const viewport = canvas.getByRole("region", { name: "PDF pages" })
    const mark = firstPage.querySelector("mark")
    if (!mark) throw new Error("Expected mark to exist")
    await waitFor(() => {
      expect(mark.getBoundingClientRect().top).toBeGreaterThanOrEqual(viewport.getBoundingClientRect().top)
      expect(mark.getBoundingClientRect().bottom).toBeLessThanOrEqual(viewport.getBoundingClientRect().bottom)
    })
    await waitFor(() => expect(canvas.getByRole("button", { name: "Next match" })).toBeEnabled())
    await userEvent.click(canvas.getByRole("button", { name: "Next match" }))
    await expect(canvas.getByText("Match 2 of 12")).toBeInTheDocument()
    await waitFor(() => expect(canvas.getByLabelText("PDF page 2").querySelectorAll(`mark.${classes.activeMatch}`)).toHaveLength(2))
    await expect(canvas.getByText("Page 2 of 12")).toBeInTheDocument()
  },
}
