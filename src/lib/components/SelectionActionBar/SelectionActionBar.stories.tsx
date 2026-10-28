import { FC, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"
import { Box, Checkbox, Table, Text } from "@mantine/core"
import { SelectionActionBar, type SelectionAction } from "./SelectionActionBar"
import { AppLayout } from "../AppLayout/AppLayout"
import { Page } from "../Page/Page"
import { Button } from "../Button/Button"
import { SidePanel } from "../SidePanel/SidePanel"

const actions: SelectionAction[] = [
  { id: "open", label: "Open", icon: "arrow-up-right-from-square", onClick: fn() },
  { id: "history", label: "History", icon: "clock-rotate-left", onClick: fn() },
  { id: "download", label: "Download", icon: "download", onClick: fn() },
  { id: "hide", label: "Hide", icon: "eye-slash", onClick: fn() },
  { id: "edit", label: "Edit file", icon: "file-pen", onClick: fn(), disabled: true, disabledReason: "Select one editable document" },
  { id: "delete", label: "Delete", icon: "trash-can", onClick: fn(), destructive: true },
]

const meta = {
  title: "Formpipe/SelectionActionBar",
  component: SelectionActionBar,
  args: { selectedCount: 3, selectionLabel: "3 documents selected", onClear: fn(), actions },
  parameters: { layout: "padded" },
} satisfies Meta<typeof SelectionActionBar>
export default meta
type Story = StoryObj<typeof meta>

export const Expanded: Story = {
  play: async ({ canvasElement, args }) => {
    const bar = within(canvasElement).getByRole("group", { name: "Selection actions" })
    const canvas = within(bar)
    expect(bar).not.toHaveAttribute("data-compact")
    const open = canvas.getByRole("button", { name: "Open" })
    expect(open).toHaveTextContent("Open")
    open.focus()
    await userEvent.keyboard("{Enter}")
    expect(args.actions[0].onClick).toHaveBeenCalledOnce()
    const edit = canvas.getByRole("button", { name: "Edit file" })
    expect(edit).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(edit)
    expect(args.actions[4].onClick).not.toHaveBeenCalled()
    expect(getComputedStyle(canvas.getByRole("button", { name: "Delete" })).backgroundColor).toBe(getComputedStyle(open).backgroundColor)
    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }))
    expect(args.onClear).toHaveBeenCalledOnce()
  },
}

export const Compact: Story = {
  render: (args) => (
    <Box w={620}>
      <SelectionActionBar {...args} />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    expect(bar).toHaveAttribute("data-compact")
    expect(bar.getBoundingClientRect().height).toBe(44)
    expect(within(bar).getByRole("button", { name: "Open" })).not.toHaveTextContent("Open")
    expect(within(bar).getByRole("status")).toHaveTextContent("3 documents selected")
  },
}

export const NoSelection: Story = {
  args: { selectedCount: 0 },
  play: ({ canvasElement }) => {
    expect(within(canvasElement).queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument()
  },
}

export const Narrow: Story = {
  render: (args) => (
    <Box w={280}>
      <SelectionActionBar {...args} />
    </Box>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    const more = await canvas.findByRole("button", { name: "More actions" })
    expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    more.focus()
    await userEvent.keyboard("{Enter}")
    const body = within(canvasElement.ownerDocument.body)
    const disabled = await body.findByRole("menuitem", { name: /Edit file/ })
    expect(disabled).toHaveAttribute("aria-disabled", "true")
    expect(disabled).toHaveTextContent("Select one editable document")
    await userEvent.click(disabled)
    expect(args.actions[4].onClick).not.toHaveBeenCalled()
    await userEvent.click(body.getByRole("menuitem", { name: "Download" }))
    expect(args.actions[2].onClick).toHaveBeenCalledOnce()
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())
  },
}

export const Mobile: Story = {
  globals: { viewport: { value: "iphonex", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    await waitFor(() => expect(bar).toHaveAttribute("data-mobile"))
    expect(bar).toHaveAttribute("data-compact")
    expect(canvas.getByRole("button", { name: "Clear selection" }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    expect(canvas.getByRole("status")).toHaveTextContent("3 documents selected")
    expect(canvas.getByRole("status").getBoundingClientRect().width).toBeLessThanOrEqual(1)
    expect(canvas.queryByRole("button", { name: "More actions" })).not.toBeInTheDocument()
    for (const action of actions) {
      const button = canvas.getByRole("button", { name: action.label })
      expect(button).not.toHaveTextContent(action.label)
      expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(44)
    }
    const deleteAction = canvas.getByRole("button", { name: "Delete" })
    const actionRow = deleteAction.parentElement
    if (!actionRow) throw new Error("Expected actionRow to exist")
    actionRow.scrollLeft = actionRow.scrollWidth
    await waitFor(() => expect(deleteAction.getBoundingClientRect().right).toBeLessThanOrEqual(actionRow.getBoundingClientRect().right + 1))
    await userEvent.click(deleteAction)
    expect(actions[5].onClick).toHaveBeenCalledOnce()
  },
}

export const ResizeOverflow: Story = {
  render: (args) => {
    const [width, setWidth] = useState(1100)
    return (
      <>
        <Button onClick={() => setWidth(620)}>Use icon width</Button>
        <Button onClick={() => setWidth(280)}>Use overflow width</Button>
        <Button onClick={() => setWidth(1100)}>Use full width</Button>
        <Box w={width} maw="100%">
          <SelectionActionBar {...args} />
        </Box>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    const checkLabels = (visible: boolean) => {
      for (const action of actions) {
        const button = within(bar).getByRole("button", { name: action.label })
        if (visible) expect(button).toHaveTextContent(action.label)
        else expect(button).not.toHaveTextContent(action.label)
      }
    }
    await waitFor(() => checkLabels(true))
    await userEvent.click(canvas.getByRole("button", { name: "Use icon width" }))
    await waitFor(() => checkLabels(false))
    expect(within(bar).queryByRole("button", { name: "More actions" })).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Use full width" }))
    await waitFor(() => checkLabels(true))
    const download = within(bar).getByRole("button", { name: "Download" })
    download.focus()
    // Programmatic resizing preserves focus, as dragging a panel divider would.
    canvas.getByRole("button", { name: "Use icon width" }).click()
    await waitFor(() => checkLabels(false))
    expect(download).toHaveFocus()
    canvas.getByRole("button", { name: "Use overflow width" }).click()
    await waitFor(() => expect(within(bar).getByRole("button", { name: "More actions" })).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Use full width" }))
    await waitFor(() => checkLabels(true))
    expect(within(bar).queryByRole("button", { name: "More actions" })).not.toBeInTheDocument()
  },
}

const DocumentSelection: FC<{ rows?: number; withPreview?: boolean }> = ({ rows = 40, withPreview = false }) => {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [selected, setSelected] = useState<number[]>([])
  const [message, setMessage] = useState("")
  const bar = (
    <SelectionActionBar
      selectedCount={selected.length}
      selectionLabel={`${selected.length} document${selected.length === 1 ? "" : "s"} selected`}
      onClear={() => setSelected([])}
      actions={actions.map((action) => ({
        ...action,
        onClick: () => setMessage(`${action.label}: ${selected.length} selected`),
        disabled: action.id === "edit" && selected.length !== 1,
      }))}
    />
  )
  return (
    <AppLayout
      header={<Text p="sm">Document Archive</Text>}
      sidebar={
        <Text p="sm" size="sm" truncate title="Navigation">
          Navigation
        </Text>
      }
      footer={
        <Text size="xs" p="sm">
          Application footer
        </Text>
      }>
      <Page
        header={{
          title: "Document Search",
          highlight: "Document",
          autoFocusTitle: false,
          description: "Select rows to show document actions.",
          titleSection: selected.length ? bar : undefined,
          rightSection: [
            <Button key="save" onClick={() => setMessage("Search saved")}>
              Save search
            </Button>,
            ...(withPreview
              ? [
                  <Button key="preview" onClick={() => setPreviewOpen(!previewOpen)}>
                    {previewOpen ? "Close preview" : "Open preview"}
                  </Button>,
                ]
              : []),
          ],
        }}
        rightPanel={
          previewOpen ? (
            <SidePanel side="right" width="45%" title="Document preview" collapsible={false}>
              <Text>Preview of the selected document</Text>
            </SidePanel>
          ) : undefined
        }>
        {message && <Text role="status">{message}</Text>}
        <Table striped>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Selected</Table.Th>
              <Table.Th>Document ID</Table.Th>
              <Table.Th>File name</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {Array.from({ length: rows }, (_, index) => (
              <Table.Tr key={index} h={48}>
                <Table.Td>
                  <Checkbox
                    aria-label={`Select document ${index + 1}`}
                    checked={selected.includes(index)}
                    onChange={(event) => setSelected(event.currentTarget.checked ? [...selected, index] : selected.filter((id) => id !== index))}
                  />
                </Table.Td>
                <Table.Td>{4294967486 - index}</Table.Td>
                <Table.Td>Document {index + 1}.pdf</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Page>
    </AppLayout>
  )
}

// Capture horizontal geometry and typography; vertical movement is expected when sticky.
function captureHeaderLayout(bar: HTMLElement, pageActions: HTMLElement[]) {
  const elements = [bar, ...bar.querySelectorAll<HTMLElement>("button, button span, button svg, [role='status']"), ...pageActions]
  const layout = elements.map((element) => ({
    left: element.getBoundingClientRect().left,
    width: element.getBoundingClientRect().width,
    fontSize: getComputedStyle(element).fontSize,
  }))
  return () => {
    const current = [bar, ...bar.querySelectorAll<HTMLElement>("button, button span, button svg, [role='status']"), ...pageActions]
    expect(current).toHaveLength(layout.length)
    for (const [index, { left, width, fontSize }] of layout.entries()) {
      const element = current[index]
      expect(element.getBoundingClientRect().left).toBeCloseTo(left, 0)
      expect(element.getBoundingClientRect().width).toBeCloseTo(width, 0)
      expect(getComputedStyle(element).fontSize).toBe(fontSize)
    }
  }
}

export const InPageHeader: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <DocumentSelection />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const title = canvas.getByRole("heading", { name: /Document\s*Search/ })
    const header = title.closest("[data-page-header]")
    if (!header) throw new Error("Expected header to exist")
    const scroll = header.parentElement
    if (!scroll) throw new Error("Expected scroll to exist")
    const titleContainer = title.parentElement
    if (!titleContainer) throw new Error("Expected a title container")
    const titleLeft = title.getBoundingClientRect().left
    const save = canvas.getByRole("button", { name: "Save search" })
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select document 1" }))
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    const mobile = header.hasAttribute("data-mobile")
    const expandedHeight = bar.getBoundingClientRect().height
    if (!mobile) expect(expandedHeight).toBe(44)
    expect(canvas.getByRole("heading", { name: /Document\s*Search/ })).toBe(title)
    expect(titleContainer.getBoundingClientRect().width).toBe(1)
    expect(canvas.getByRole("button", { name: "Save search" })).toBe(save)
    await waitFor(() => expect(save).toBeVisible())
    if (!mobile) expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(save.getBoundingClientRect().left)
    expect(bar.getBoundingClientRect().left).toBeCloseTo(titleLeft, 0)
    const icon = within(bar).getByRole("button", { name: "Open" }).querySelector("svg")
    if (!icon) throw new Error("Expected icon to exist")
    const iconHeight = icon.getBoundingClientRect().height
    const checkLayout = captureHeaderLayout(bar, [save])
    scroll.scrollTop = 400
    await waitFor(() => expect(header).toHaveAttribute("data-compact"))
    await waitFor(() => {
      expect(bar.getBoundingClientRect().height).toBe(mobile ? expandedHeight : 38)
      expect(icon.getBoundingClientRect().height).toBe(iconHeight)
      expect(bar.getBoundingClientRect().left).toBeCloseTo(titleLeft, 0)
      checkLayout()
      for (const button of within(bar).getAllByRole("button")) {
        expect(button.getBoundingClientRect().top - bar.getBoundingClientRect().top).toBeGreaterThanOrEqual(4)
        expect(bar.getBoundingClientRect().bottom - button.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(4)
      }
    })
    expect(bar.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().top)
    expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(header.getBoundingClientRect().right)
    for (const action of actions) {
      const button = within(bar).queryByRole("button", { name: action.label })
      if (mobile) expect(button).not.toHaveTextContent(action.label)
      else expect(button).toHaveTextContent(action.label)
    }
    if (mobile) {
      await waitFor(() => expect(save).not.toBeVisible())
      scroll.scrollTop = 300
      await waitFor(() => expect(save).toBeVisible())
    } else {
      expect(canvas.getByRole("button", { name: "Save search" })).toBe(save)
      expect(save).toBeVisible()
      expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(save.getBoundingClientRect().left)
    }
    await userEvent.click(within(bar).getByRole("button", { name: "Clear selection" }))
    expect(canvas.queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument()
    expect(canvas.getByRole("heading", { name: /Document\s*Search/ })).toBe(title)
    expect(titleContainer.getBoundingClientRect().width).toBeGreaterThan(1)
    scroll.scrollTop = 0
    await waitFor(() => expect(canvas.getByRole("button", { name: "Save search" })).toBeVisible())
  },
}

export const InPageHeaderMobile: Story = {
  ...InPageHeader,
  globals: { viewport: { value: "iphonex", isRotated: false } },
}

export const ShortPage: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <DocumentSelection rows={3} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select document 1" }))
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    const header = bar.closest("[data-page-header]")
    if (!header) throw new Error("Expected header to exist")
    expect(header).not.toHaveAttribute("data-compact")
    expect(bar.getBoundingClientRect().height).toBe(44)
    expect(canvas.getByText("Document 1.pdf").getBoundingClientRect().top).toBeGreaterThan(header.getBoundingClientRect().bottom)
    expect(canvas.getByRole("button", { name: "Save search" })).toBeVisible()
  },
}

export const InPageHeaderWithPreview: Story = {
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "mediumLaptop", isRotated: false } },
  render: () => <DocumentSelection withPreview />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select document 1" }))
    const bar = canvas.getByRole("group", { name: "Selection actions" })
    const header = bar.closest("[data-page-header]")
    if (!header) throw new Error("Expected header to exist")
    const scroll = header.parentElement
    if (!scroll) throw new Error("Expected scroll to exist")
    const left = bar.getBoundingClientRect().left
    const icon = within(bar).getByRole("button", { name: "Open" }).querySelector("svg")
    if (!icon) throw new Error("Expected icon to exist")
    const iconHeight = icon.getBoundingClientRect().height
    const checkLabels = (visible: boolean) => {
      for (const action of actions) {
        const button = within(bar).getByRole("button", { name: action.label })
        if (visible) expect(button).toHaveTextContent(action.label)
        else expect(button).not.toHaveTextContent(action.label)
      }
      expect(bar.getBoundingClientRect().left).toBeCloseTo(left, 0)
      expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(canvas.getByRole("button", { name: "Save search" }).getBoundingClientRect().left)
    }
    await waitFor(() => checkLabels(true))
    const checkWideLayout = captureHeaderLayout(bar, [canvas.getByRole("button", { name: "Save search" })])
    await userEvent.click(canvas.getByRole("button", { name: "Open preview" }))
    await waitFor(() => checkLabels(false))
    expect(within(bar).queryByRole("button", { name: "More actions" })).not.toBeInTheDocument()
    const checkNarrowLayout = captureHeaderLayout(bar, [canvas.getByRole("button", { name: "Save search" })])
    scroll.scrollTop = 400
    await waitFor(() => {
      expect(header).toHaveAttribute("data-compact")
      expect(bar.getBoundingClientRect().height).toBe(38)
      expect(icon.getBoundingClientRect().height).toBe(iconHeight)
      checkLabels(false)
      checkNarrowLayout()
    })
    await userEvent.click(canvas.getByRole("button", { name: "Close preview" }))
    await waitFor(() => {
      checkLabels(true)
      checkWideLayout()
    })
  },
}

export const SelectionLifecycle: Story = {
  render: (args) => {
    const [selectedCount, setSelectedCount] = useState(0)
    return (
      <Box w={280}>
        <Button onClick={() => setSelectedCount((count) => (count > 0 ? 0 : 1))}>Toggle selection</Button>
        <SelectionActionBar {...args} selectedCount={selectedCount} selectionLabel="Selected documents" />
      </Box>
    )
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const toggle = canvas.getByRole("button", { name: "Toggle selection" })
    expect(canvas.queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument()

    await userEvent.click(toggle)
    await userEvent.click(await canvas.findByRole("button", { name: "More actions" }))
    await body.findByRole("menu")
    // Clear selection while focus remains in the open menu, without an outside click closing it first.
    toggle.click()
    await waitFor(() => expect(canvas.queryByRole("group", { name: "Selection actions" })).not.toBeInTheDocument())
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument())

    await userEvent.click(toggle)
    // Stable actions and label must not prevent measurement from restarting.
    const more = await canvas.findByRole("button", { name: "More actions" })
    expect(body.queryByRole("menu")).not.toBeInTheDocument()
    await userEvent.click(more)
    await userEvent.click(await body.findByRole("menuitem", { name: "Download" }))
    expect(args.actions[2].onClick).toHaveBeenCalledOnce()
  },
}
