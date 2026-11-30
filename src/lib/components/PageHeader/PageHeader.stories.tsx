import { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { Select, Text, TextInput, Tooltip } from "@mantine/core"
import { PageHeader } from "./PageHeader"
import { Button } from "../Button/Button"
import { Dropdown } from "../Dropdown/Dropdown"
import { Icon } from "../Icon/Icon"
import { AppLayout } from "../AppLayout/AppLayout"
import { Page } from "../Page/Page"
import { SidePanel } from "../SidePanel/SidePanel"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { ActionIcon } from "../../main"

type Story = StoryObj<typeof PageHeader>

export default {
  title: "Lasernet/PageHeader",
  component: PageHeader,
} satisfies Meta<typeof PageHeader>

export const Welcome: Story = {
  args: {
    title: "Welcome Ben, what would you like to do today?",
    highlight: "Ben",
    description: "To get started use the options below.",
    rightSection: [
      <Button variant={"filled"} leftIcon={"plus"} onClick={fn()}>
        Upload
      </Button>,
    ],
  },
}

export const UploadFiles: Story = {
  args: {
    title: "Upload files",
    highlight: "Upload",
    description: "To get started use the options below.",
  },
}

export const UploadFiles8: Story = {
  args: {
    title: "Upload files (8)",
    highlight: "Upload",
    description: "To get started use the options below.",
    rightSection: [
      <Button variant={"outline"} leftIcon={"plus"} onClick={fn()}>
        Add more
      </Button>,
      <Button variant={"outline"} leftIcon={"trash-can"} onClick={fn()}>
        Delete
      </Button>,
      <Button variant={"filled"} leftIcon={"arrow-up-from-bracket"} onClick={fn()}>
        Upload files (8)
      </Button>,
    ],
  },
}

export const WithControls: Story = {
  args: {
    ...UploadFiles8.args,
    controls: [<ActionIcon variant={"subtle"} icon={"sliders"} aria-label={"Display options"} />],
  },
}

export const WithControlsButNoDescription: Story = {
  args: {
    ...UploadFiles8.args,
    description: undefined,
    controls: [<ActionIcon variant={"subtle"} icon={"sliders"} aria-label={"Display options"} />],
  },
}

export const NewSearch: Story = {
  args: {
    title: "New search",
    highlight: "New",
    leftSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Edit name
      </Button>,
    ],
    rightSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Cancel
      </Button>,
      <Button variant={"filled"} disabled onClick={fn()}>
        Create search
      </Button>,
    ],
  },
}

export const ComplexPage: Story = {
  args: {
    title: "Complex Page",
    leftSection: [<TextInput placeholder={"Search"} miw={250} />],
    rightSection: [
      <Button variant={"subtle"} onClick={fn()}>
        Cancel
      </Button>,
      <Button variant={"filled"} disabled onClick={fn()}>
        Create search
      </Button>,
    ],
    secondaryActions: [
      { icon: "trash-can", label: "Delete", onClick: fn() },
      { icon: "info", label: "Information", onClick: fn() },
      { icon: "copy", label: "Duplicate", onClick: fn() },
    ],
  },
}

export const ReallyLongTitle: Story = {
  args: {
    ...ComplexPage.args,
    title: "This is a really long title that might wrap onto multiple lines depending on the screen size and it's quite annoying but we need to deal",
    highlight: "really",
    description: "This is a description that goes along with the really long title. It provides additional context and information about the page.",
  },
}

const scrollContent = Array.from({ length: 40 }, (_, index) => (
  <Text key={index} p="lg">
    Page content row {index + 1}
  </Text>
))

export const StickyInPage: Story = {
  parameters: { layout: "fullscreen" },
  args: {
    title: "Customer details",
    highlight: "Customer",
    description: "Review the customer and save your changes.",
    autoFocusTitle: false,
    leftSection: [<TextInput aria-label="Customer reference" defaultValue="Acme" />],
    rightSection: [
      <Button variant="outline" disabled>
        Delete
      </Button>,
      <Tooltip label="Save your changes">
        <span>
          <Button leftIcon="check" onClick={fn()}>
            Save changes
          </Button>
        </span>
      </Tooltip>,
    ],
    secondaryActions: [{ icon: "arrow-down", label: "Export customer", onClick: fn() }],
  },
  render: (args) => (
    <AppLayout header={<Text p="sm">Application top bar</Text>} footer={<Text>Application footer</Text>}>
      <Page
        header={args}
        leftPanel={
          <SidePanel title="Filters" width={160}>
            <Text>Independent panel content</Text>
          </SidePanel>
        }>
        <Button>Content action</Button>
        {scrollContent}
      </Page>
    </AppLayout>
  ),
  play: async ({ canvasElement, args, userEvent }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole("heading", { name: /Customer\s*details/ })
    const header = heading.closest("[data-page-header]")
    const scrollArea = header?.parentElement
    const appBar = canvas.getByText("Application top bar").closest("header")
    if (!(header instanceof HTMLElement) || !scrollArea || !appBar) throw new Error("Missing page layout")

    const save = canvas.getByRole("button", { name: "Save changes" })
    const more = canvas.getByRole("button", { name: "More page actions" })
    const reference = canvas.getByRole("textbox", { name: "Customer reference" })
    const description = canvas.getByText("Review the customer and save your changes.")
    expect(header).not.toContainElement(description)
    expect(description.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom - 1)
    const mobile = header.hasAttribute("data-mobile")
    const normalHeight = header.getBoundingClientRect().height
    const normalButtonHeight = save.getBoundingClientRect().height
    const normalButtonPadding = parseFloat(getComputedStyle(save).paddingInlineStart)
    const normalIconHeight = more.getBoundingClientRect().height
    const normalInputHeight = reference.getBoundingClientRect().height
    const normalInputFontSize = getComputedStyle(reference).fontSize
    const label = canvas.getByText("Save changes")
    const normalLabelSize = parseFloat(getComputedStyle(label).fontSize)
    const normalTitleSize = parseFloat(getComputedStyle(heading).fontSize)
    const panel = canvas.getByTestId("side-panel-left")
    const panelTop = panel.getBoundingClientRect().top

    await userEvent.type(reference, " updated")
    save.focus()
    scrollArea.scrollTop = 350

    await waitFor(() => {
      expect(header).toHaveAttribute("data-compact")
      expect(getComputedStyle(header).boxShadow).not.toBe("none")
      expect(header.getBoundingClientRect().top).toBeCloseTo(appBar.getBoundingClientRect().bottom, 0)
      expect(header.getBoundingClientRect().height).toBeLessThan(normalHeight)
      expect(parseFloat(getComputedStyle(heading).fontSize)).toBeLessThan(normalTitleSize)
      expect(description.getBoundingClientRect().bottom).toBeLessThanOrEqual(header.getBoundingClientRect().top)
      const headerCenter = header.getBoundingClientRect().top + header.getBoundingClientRect().height / 2
      const buttonCenter = more.getBoundingClientRect().top + more.getBoundingClientRect().height / 2
      expect(Math.abs(buttonCenter - headerCenter)).toBeLessThanOrEqual(1)
      if (mobile) {
        expect(more.getBoundingClientRect().height).toBeCloseTo(normalIconHeight, 0)
        expect(reference.getBoundingClientRect().height).toBeCloseTo(normalInputHeight, 0)
        expect(getComputedStyle(reference).fontSize).toBe(normalInputFontSize)
      } else {
        expect(save.getBoundingClientRect().height).toBeLessThan(normalButtonHeight)
        expect(parseFloat(getComputedStyle(save).paddingInlineStart)).toBeLessThan(normalButtonPadding)
        expect(more.getBoundingClientRect().height).toBeLessThan(normalIconHeight)
        expect(parseFloat(getComputedStyle(label).fontSize)).toBeLessThan(normalLabelSize)
      }
    })
    if (mobile) {
      await waitFor(() => expect(save).not.toBeVisible())
      scrollArea.scrollTop = 300
      await waitFor(() => {
        expect(save).toBeVisible()
        expect(save.getBoundingClientRect().height).toBeCloseTo(normalButtonHeight, 0)
        expect(parseFloat(getComputedStyle(label).fontSize)).toBe(normalLabelSize)
      })
    } else {
      expect(save).toHaveFocus()
    }
    expect(canvas.getByRole("button", { name: "Save changes" })).toBe(save)
    expect(reference).toHaveValue("Acme updated")
    expect(canvas.getByRole("button", { name: "Delete" })).toBeDisabled()
    expect(canvas.getByRole("button", { name: "Content action" }).getBoundingClientRect().height).toBeCloseTo(normalButtonHeight, 0)
    expect(panel.getBoundingClientRect().top).toBeCloseTo(panelTop, 0)
    expect(window.scrollY).toBe(0)

    await userEvent.click(save)
    await userEvent.click(more)
    await userEvent.click(await within(document.body).findByRole("menuitem", { name: "Export customer" }))
    expect(args.secondaryActions?.[0].onClick).toHaveBeenCalledOnce()

    scrollArea.scrollTop = scrollArea.scrollHeight
    await waitFor(() => expect(header.getBoundingClientRect().top).toBeCloseTo(appBar.getBoundingClientRect().bottom, 0))
    expect(save.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight)
    if (mobile) {
      await waitFor(() => expect(save).not.toBeVisible())
      scrollArea.scrollTop -= 10
      await waitFor(() => expect(save).toBeVisible())
      const tray = canvasElement.querySelector("[data-page-header-actions]")
      if (!(tray instanceof HTMLElement)) throw new Error("Missing mobile action tray")
      await waitFor(() => expect(tray.getBoundingClientRect().bottom).toBeCloseTo(canvas.getByRole("contentinfo").getBoundingClientRect().top, 0))
      expect(save.getBoundingClientRect().width).toBeGreaterThan(window.innerWidth * 0.8)
      await waitFor(() => expect(canvas.getByText("Page content row 40").getBoundingClientRect().bottom).toBeLessThanOrEqual(tray.getBoundingClientRect().top))
      try {
        useGlobalStore.setState({ activeRightPanel: "mobile-tray-test" })
        await waitFor(() => expect(save).not.toBeVisible())
        useGlobalStore.setState({ activeRightPanel: undefined, sidebarExpanded: true })
        expect(save).not.toBeVisible()
      } finally {
        useGlobalStore.setState({ activeRightPanel: undefined, sidebarExpanded: false })
      }
      await waitFor(() => expect(save).toBeVisible())
      expect(canvas.getByRole("button", { name: "Save changes" })).toBe(save)
    }

    scrollArea.scrollTop = 0
    await waitFor(() => {
      expect(header).not.toHaveAttribute("data-compact")
      expect(header.getBoundingClientRect().height).toBeCloseTo(normalHeight, 0)
      expect(save.getBoundingClientRect().height).toBeCloseTo(normalButtonHeight, 0)
    })
  },
}

export const StickyOnWindow: Story = {
  args: { ...StickyInPage.args, leftSection: undefined, autoFocusTitle: false },
  render: (args) => (
    <div>
      <PageHeader {...args} />
      {scrollContent}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const heading = within(canvasElement).getByRole("heading", { name: /Customer\s*details/ })
    const header = heading.closest("[data-page-header]")
    if (!(header instanceof HTMLElement)) throw new Error("Missing header")
    try {
      window.scrollTo(0, 350)
      await waitFor(() => {
        expect(header).toHaveAttribute("data-compact")
        expect(header.getBoundingClientRect().top).toBeCloseTo(0, 0)
        expect(within(canvasElement).getByText("Review the customer and save your changes.").getBoundingClientRect().bottom).toBeLessThanOrEqual(0)
      })
    } finally {
      window.scrollTo(0, 0)
    }
    await waitFor(() => expect(header).not.toHaveAttribute("data-compact"))
  },
}

export const StickyOnNarrowPage: Story = {
  parameters: { layout: "fullscreen" },
  args: {
    ...StickyInPage.args,
    title: "A customer with a very long account name",
    highlight: "customer",
  },
  render: (args) => (
    <AppLayout header={<Text p="sm">Application top bar</Text>}>
      <div style={{ width: 820, maxWidth: "100%" }}>
        <Page header={args}>{scrollContent}</Page>
      </div>
    </AppLayout>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole("heading")
    const header = heading.closest("[data-page-header]")
    const scrollArea = header?.parentElement
    if (!(header instanceof HTMLElement) || !scrollArea) throw new Error("Missing page layout")
    const normalHeight = header.getBoundingClientRect().height
    scrollArea.scrollTop = 350
    await waitFor(() => {
      expect(header).toHaveAttribute("data-compact")
      expect(header.getBoundingClientRect().height).toBeLessThan(normalHeight)
    })
    for (const button of within(header).getAllByRole("button")) {
      const inTray = !!button.closest("[data-page-header-actions]")
      expect(button.getBoundingClientRect().left).toBeGreaterThanOrEqual(inTray ? 0 : header.getBoundingClientRect().left)
      expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(inTray ? window.innerWidth : header.getBoundingClientRect().right)
      expect(button.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight)
    }
    expect(heading.getBoundingClientRect().width).toBeGreaterThan(0)
    scrollArea.scrollTop = 0
    await waitFor(() => expect(header).not.toHaveAttribute("data-compact"))
  },
}

export const ShortPage: Story = {
  parameters: { layout: "fullscreen" },
  args: { ...StickyInPage.args, leftSection: undefined },
  render: (args) => (
    <AppLayout header={<Text p="sm">Application top bar</Text>}>
      <Page header={args}>
        <Text>A short page keeps its full header.</Text>
      </Page>
    </AppLayout>
  ),
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector("[data-page-header]")
    const scrollArea = header?.parentElement
    if (!(header instanceof HTMLElement) || !scrollArea) throw new Error("Missing page layout")
    // Give this page a small amount of overflow, less than the header's height.
    const content = scrollArea.lastElementChild
    if (!(content instanceof HTMLElement)) throw new Error("Missing content")
    const contentOffset = content.getBoundingClientRect().top - scrollArea.getBoundingClientRect().top + scrollArea.scrollTop
    const reservedPadding = parseFloat(getComputedStyle(scrollArea).paddingBottom)
    content.style.minHeight = `${scrollArea.clientHeight - contentOffset - reservedPadding + 40}px`
    scrollArea.scrollTop = 32
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    expect(scrollArea.scrollTop).toBeGreaterThan(24)
    expect(header).not.toHaveAttribute("data-compact")
    scrollArea.scrollTop = 0
    content.style.minHeight = ""
  },
}

// Storybook's test adapter applies story viewport globals, overriding CLI viewport flags.
export const MobileActions: Story = {
  ...StickyInPage,
  globals: { viewport: { value: "iphonex", isRotated: false } },
  play: async (context) => {
    await waitFor(() => expect(context.canvasElement.querySelector("[data-page-header]")).toHaveAttribute("data-mobile"))
    await StickyInPage.play?.(context)
  },
}

export const MobileWindowScroll: Story = {
  ...StickyOnWindow,
  globals: { viewport: { value: "iphonex", isRotated: false } },
  play: async (context) => {
    const header = context.canvasElement.querySelector("[data-page-header]")
    await waitFor(() => expect(header).toHaveAttribute("data-mobile"))
    const save = within(context.canvasElement).getByRole("button", { name: "Save changes" })
    const height = save.getBoundingClientRect().height
    try {
      window.scrollTo(0, 350)
      await waitFor(() => {
        expect(header).toHaveAttribute("data-compact")
        expect(save).not.toBeVisible()
      })
      window.scrollTo(0, 300)
      await waitFor(() => {
        expect(save).toBeVisible()
        expect(save.getBoundingClientRect().height).toBeCloseTo(height, 0)
      })
      window.scrollTo(0, 400)
      await waitFor(() => expect(save).not.toBeVisible())
    } finally {
      window.scrollTo(0, 0)
    }
    await waitFor(() => {
      expect(header).not.toHaveAttribute("data-compact")
      expect(save).toBeVisible()
    })
  },
}

export const CentralControls: Story = {
  parameters: { layout: "fullscreen" },
  args: {
    title: "Search documents across the customer archive",
    highlight: "documents",
    autoFocusTitle: false,
    leftSection: [
      <TextInput aria-label="Search documents" w={180} defaultValue="invoice" leftSection={<Icon name="magnifying-glass" />} />,
      <Select aria-label="Document status" w={150} defaultValue="All statuses" data={["All statuses", "Archived"]} />,
      <Dropdown
        width={150}
        value={{ value: "all", label: "All documents" }}
        data={[
          { value: "all", label: "All documents" },
          { value: "processed", label: "Processed" },
        ]}
      />,
    ],
    rightSection: [<Button onClick={fn()}>Save search</Button>],
  },
  render: (args) => (
    <AppLayout header={<Text p="sm">Application top bar</Text>}>
      <div style={{ width: 980, maxWidth: "100%" }}>
        <Page header={args}>
          <TextInput aria-label="Outside search" defaultValue="Unchanged" />
          {scrollContent}
        </Page>
      </div>
    </AppLayout>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole("heading")
    const header = heading.closest("[data-page-header]")
    const scrollArea = header?.parentElement
    if (!(header instanceof HTMLElement) || !scrollArea) throw new Error("Missing header")
    const search = canvas.getByRole("textbox", { name: "Search documents" })
    const select = canvas.getByRole("combobox", { name: "Document status" })
    const dropdown = canvas.getByRole("combobox", { name: "All documents" })
    const save = canvas.getByRole("button", { name: "Save search" })
    const outside = canvas.getByRole("textbox", { name: "Outside search" })
    const controls = [search, select, dropdown]
    const heights = controls.map((control) => control.getBoundingClientRect().height)
    const fonts = controls.map((control) => parseFloat(getComputedStyle(control).fontSize))
    const outsideHeight = outside.getBoundingClientRect().height
    const center = (element: HTMLElement) => element.getBoundingClientRect().top + element.getBoundingClientRect().height / 2
    const checkRow = () => {
      for (const control of [heading, ...controls]) {
        expect(Math.abs(center(control) - center(save))).toBeLessThanOrEqual(1)
      }
      expect(save.getBoundingClientRect().right).toBeLessThanOrEqual(header.getBoundingClientRect().right)
      expect(heading.getBoundingClientRect().width).toBeGreaterThan(0)
    }
    checkRow()
    await userEvent.type(search, " updated")
    scrollArea.scrollTop = 350
    await waitFor(() => {
      expect(header).toHaveAttribute("data-compact")
      for (const [index, control] of controls.entries()) {
        expect(control.getBoundingClientRect().height).toBeLessThan(heights[index])
        expect(control.getBoundingClientRect().height).toBeCloseTo(save.getBoundingClientRect().height, 0)
        expect(parseFloat(getComputedStyle(control).fontSize)).toBeLessThan(fonts[index])
      }
      checkRow()
    })
    expect(search).toHaveFocus()
    expect(search).toHaveValue("invoice updated")
    expect(outside.getBoundingClientRect().height).toBe(outsideHeight)
    await userEvent.click(select)
    await userEvent.click(await within(document.body).findByRole("option", { name: "Archived" }))
    await userEvent.click(dropdown)
    await userEvent.click(await within(document.body).findByRole("option", { name: "Processed" }))
    expect(select).toHaveValue("Archived")
    expect(dropdown).toHaveTextContent("Processed")
    scrollArea.scrollTop = 0
    await waitFor(() => {
      expect(header).not.toHaveAttribute("data-compact")
      for (const [index, control] of controls.entries()) {
        expect(control.getBoundingClientRect().height).toBeCloseTo(heights[index], 0)
      }
      checkRow()
    })
    expect(canvas.getByRole("textbox", { name: "Search documents" })).toBe(search)
    expect(select).toHaveValue("Archived")
    expect(dropdown).toHaveTextContent("Processed")
  },
}

export const StackedSecondaryAction: Story = {
  args: {
    title: "Saved searches",
    highlight: "searches",
    autoFocusTitle: false,
    secondaryActions: [
      {
        icon: [
          { name: "magnifying-glass", transform: { size: 14, x: -2, y: 2 } },
          { name: "plus", transform: { size: 8, x: 5, y: -5 } },
        ],
        label: "Create search",
        onClick: fn(),
      },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "More page actions" }))
    const menuItem = await within(canvasElement.ownerDocument.body).findByRole("menuitem", { name: "Create search" })
    await waitFor(() => expect(within(menuItem).getByTestId("icon-magnifying-glass")).toBeVisible())
    expect(within(menuItem).getByTestId("icon-plus")).toBeVisible()
    await userEvent.click(menuItem)
    const firstAction = args.secondaryActions?.[0]
    if (!firstAction) throw new Error("This story requires a secondary action")
    expect(firstAction.onClick).toHaveBeenCalledOnce()
  },
}
