import type { Meta, StoryObj } from "@storybook/react"
import { expect, within } from "@storybook/test"
import { Flex } from "@mantine/core"
import { DocumentViewer } from "./DocumentViewer"
import DummyPDF from "storybook/assets/dummy.pdf"
import DummySinglePagePDF from "storybook/assets/dummySinglePage.pdf"
import DummyHTML from "storybook/assets/dummy.html?raw"
import DummySVG from "storybook/assets/Formpipe.svg?raw"
import DummyJPEG from "storybook/assets/Formpipe.jpeg"
import DummyPNG from "storybook/assets/Formpipe.png"
import DummyJPG from "storybook/assets/Formpipe.jpg"
import DummyICO from "storybook/assets/Formpipe.ico"
import DummyGIF from "storybook/assets/dummy.gif"

const meta = {
  title: "Formpipe/DocumentViewer",
  component: DocumentViewer,
  argTypes: {
    data: {
      control: false,
      description: "File Blob to be rendered",
    },
    contentType: {
      control: false,
      description: "File content-type",
    },
    onPdfLoadError: {
      control: false,
      description: "PDF load error callback",
    },
    onPdfLoadSuccess: {
      control: false,
      description: "PDF load success callback",
    },
  },
  render: (args, { loaded: { data } }) => <DocumentViewer {...args} data={(data ?? args.data) as Blob} />,
} satisfies Meta<typeof DocumentViewer>

export default meta
type Story = StoryObj<typeof DocumentViewer>

/**
 *  PDF story
 */
export const PDF: Story = {
  args: {
    contentType: "application/pdf",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyPDF as URL).then((res) => res.blob()),
    }),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, true, false, 2)
  },
  decorators: [
    (Story) => (
      <Flex justify={"center"}>
        <div style={{ position: "relative", width: "100%", maxWidth: "700px" }}>
          <Story />
        </div>
      </Flex>
    ),
  ],
}

/**
 *  PDF Single Page story
 */
export const PDFSinglePage: Story = {
  args: {
    contentType: "application/pdf",
  },
  loaders: [
    async () => ({
      data: await fetch(DummySinglePagePDF as URL).then((res) => res.blob()),
    }),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, true, false, 1)
  },
  decorators: [
    (Story) => (
      <Flex justify={"center"}>
        <div style={{ position: "relative", width: "100%", maxWidth: "700px" }}>
          <Story />
        </div>
      </Flex>
    ),
  ],
}

/**
 *  HTML story
 */
export const HTML: Story = {
  args: {
    contentType: "text/html",
    data: new Blob([DummyHTML as string], { type: "text/html" }),
  },
  decorators: [
    (Story) => (
      <Flex justify={"center"}>
        <div style={{ position: "relative", width: "100%", maxWidth: "700px" }}>
          <Story />
        </div>
      </Flex>
    ),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, false)

    /** Wait for iframe to render the content */
    /** TODO - snapshots are not consistent unless the following height attribute value is awaited on
     *  TODO - however, the following "await expect"s does not seem to wait for the correct values,
     *  TODO - even though they are present/correct correct when inspected in browser */
    // const iframe = within(canvasElement).queryByTitle(`markup-viewer-iframe`)
    // await expect(iframe).toBeTruthy()
    // await expect(iframe).toHaveAttribute("height", "776")
  },
}

/**
 *  SVG story
 */
export const SVG: Story = {
  args: {
    contentType: "image/svg+xml",
    data: new Blob([DummySVG as string], { type: "image/svg+xml" }),
  },
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, false)
  },
}

/**
 *  PNG story
 */
export const PNG: Story = {
  args: {
    contentType: "image/png",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyPNG as URL).then((res) => res.blob()),
    }),
  ],
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, true)

    /** Wait for transforms to finish (ensures consistent snapshot) */
    /** TODO - issue with Image Viewer Transform component results in inconsistent snapshots */
    // const imageViewer = await within(canvasElement).findByAltText("a preview of the document")
    // await expect(imageViewer.parentElement).toBeTruthy()
    // await expect(imageViewer.parentElement).toHaveAttribute("style", "transform: translate(47.5px, 205px) scale(1);")
  },
}

/**
 *  JPG story
 */
export const JPG: Story = {
  args: {
    contentType: "image/jpg",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyJPG as URL).then((res) => res.blob()),
    }),
  ],
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, true)

    /** Wait for transforms to finish (ensures consistent snapshot) */
    // const imageViewer = await within(canvasElement).findByAltText("a preview of the document")
    // await expect(imageViewer.parentElement).toBeTruthy()
    // await expect(imageViewer.parentElement).toHaveAttribute("style", "transform: translate(47.5px, 205px) scale(1);")
  },
}

/**
 *  JPEG story
 */
export const JPEG: Story = {
  args: {
    contentType: "image/jpeg",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyJPEG as URL).then((res) => res.blob()),
    }),
  ],
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, true)

    /** Wait for transforms to finish (ensures consistent snapshot) */
    // const imageViewer = await within(canvasElement).findByAltText("a preview of the document")
    // await expect(imageViewer.parentElement).toBeTruthy()
    // await expect(imageViewer.parentElement).toHaveAttribute("style", "transform: translate(47.5px, 205px) scale(1);")
  },
}

/**
 *  GIF story
 */
export const GIF: Story = {
  args: {
    contentType: "image/gif",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyGIF as URL).then((res) => res.blob()),
    }),
  ],
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, true)

    /** Wait for transforms to finish (ensures consistent snapshot) */
    // const imageViewer = await within(canvasElement).findByAltText("a preview of the document")
    // await expect(imageViewer.parentElement).toBeTruthy()
    // await expect(imageViewer.parentElement).toHaveAttribute("style", "transform: translate(-390.5px, -108px) scale(1);")
  },
}

/**
 *  X-ICON story
 */
export const X_ICON: Story = {
  args: {
    contentType: "image/x-icon",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyICO as URL).then((res) => res.blob()),
    }),
  ],
  parameters: {
    layout: "centered",
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, true)

    /** Wait for transforms to finish (ensures consistent snapshot) */
    // const imageViewer = await within(canvasElement).findByAltText("a preview of the document")
    // await expect(imageViewer.parentElement).toBeTruthy()
    // await expect(imageViewer.parentElement).toHaveAttribute("style", "transform: translate(47.5px, 205px) scale(1);")
  },
}

/**
 * BMP story
 */
export const BMP: Story = {
  args: {
    contentType: "image/bmp",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyJPG as URL).then((res) => res.blob()),
    }),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, true, false, false)
  },
}

/**
 * TIFF story
 */
export const TIFF: Story = {
  args: {
    contentType: "image/tiff",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyJPG as URL).then((res) => res.blob()),
    }),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, true, false, false)
  },
}

/**
 *  PDF Load Failed story
 */
export const PDFLoadFailed: Story = {
  args: {
    contentType: "application/pdf",
    data: new Blob(["Invalid PDF data"], { type: "application/pdf" }),
  },
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, true, false, false, false)
  },
}

/**
 *  Unsupported File Content Type story
 */
export const UnsupportedFileContentType: Story = {
  args: {
    contentType: "Invalid Content Type",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyJPG as URL).then((res) => res.blob()),
    }),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, true, false, false)
  },
}

/**
 *  Narrow Container PDF story
 */
export const NarrowContainerPDF: Story = {
  args: {
    contentType: "application/pdf",
  },
  loaders: [
    async () => ({
      data: await fetch(DummyPDF as URL).then((res) => res.blob()),
    }),
  ],
  decorators: [
    (Story) => (
      <Flex justify={"center"}>
        <div style={{ position: "relative", width: "300px" }}>
          <Story />
        </div>
      </Flex>
    ),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, true, false, 2, true)
  },
}

/**
 *  Narrow Container HTML story
 */
export const NarrowContainerHTML: Story = {
  args: {
    contentType: "text/html",
    data: new Blob([DummyHTML as string], { type: "text/html" }),
  },
  decorators: [
    (Story) => (
      <Flex justify={"center"}>
        <div style={{ position: "relative", width: "300px" }}>
          <Story />
        </div>
      </Flex>
    ),
  ],
  play: async ({ canvasElement }) => {
    await performTests(canvasElement, false, false, false, false)

    /** Wait for iframe to render the content */
    // const iframe = await within(canvasElement).queryByTitle(`markup-viewer-iframe`)
    // await expect(iframe).toBeTruthy()
    // await expect(iframe).toHaveAttribute("height", "1028")
  },
}

/**
 * Helper for testing canvas for commonly displayed elements, with passed expectation flags
 * @param canvasElement
 * @param isLoadFailedMsgDisplayed
 * @param isPreviewNotAvailableMsgDisplayed
 * @param isPdfPagePaginationDisplayed
 * @param isImageControlsDisplayed
 * @param isNarrowContainer
 * @param pdfPageCount
 */
const performTests = async (
  canvasElement: HTMLElement,
  isLoadFailedMsgDisplayed: boolean,
  isPreviewNotAvailableMsgDisplayed: boolean,
  isPdfPagePaginationDisplayed: boolean,
  isImageControlsDisplayed: boolean,
  pdfPageCount = 0,
  isNarrowContainer = false,
) => {
  const canvas = within(canvasElement)

  if (isLoadFailedMsgDisplayed) {
    expect(await canvas.findByText("Failed to load PDF file.", { exact: true })).toBeVisible()
  }

  if (isPreviewNotAvailableMsgDisplayed) {
    expect(await canvas.findByText("No preview is available for files of this type", { exact: true })).toBeVisible()
  }

  if (isPdfPagePaginationDisplayed) {
    expect(await canvas.findByTestId("icon-arrow-left", { exact: true })).toBeVisible()
    expect(await canvas.findByTestId("icon-arrow-left", { exact: true })).toBeVisible()

    if (isLoadFailedMsgDisplayed || isNarrowContainer) {
      expect(await canvas.queryByText(`Page 1 of ${pdfPageCount}`, { exact: true })).toBeFalsy()
    } else {
      expect(await canvas.findByText(`Page 1 of ${pdfPageCount}`, { exact: true })).toBeVisible()
    }
  }

  if (isImageControlsDisplayed) {
    expect(await canvas.findByTestId("icon-minus", { exact: true })).toBeVisible()
    expect(await canvas.findByTestId("icon-plus", { exact: true })).toBeVisible()
    expect(await canvas.findByTestId("icon-magnifying-glass", { exact: true })).toBeVisible()
    if (isNarrowContainer) {
      expect(await canvas.queryByText("Original Size", { exact: true })).toBeFalsy()
    } else {
      expect(await canvas.findByText("Original Size", { exact: true })).toBeVisible()
    }
  }
}
