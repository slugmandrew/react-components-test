import { SectionHeader } from "../SectionHeader/SectionHeader"
import { Meta, StoryObj } from "@storybook/react-vite"
import { Stack, Text, Title } from "@mantine/core"
import { FC, useState } from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { ActionCard } from "../ActionCard/ActionCard"
import { CheckboxCard } from "../CheckboxCard/CheckboxCard"
import { CollectionLayout, CollectionPagination } from "./Collection"
import { CollectionDisplayOptions, CollectionFilter } from "./CollectionControls"
import { useCollection } from "../../hooks/useCollection"
import { FormpipeMenuItem } from "../../../global/types"
import { namedCollection } from "../../utils/collection"
import { ListItem } from "components/ListItem/ListItem"

type ExampleItem = { name: string; label: string; type: "search" | "upload" | "download" }
const items: ExampleItem[] = Array.from({ length: 24 }, (_, index) => {
  const type = index % 3 === 0 ? "search" : index % 3 === 1 ? "upload" : "download"
  return {
    name: `configuration-${index + 1}`,
    label: `Invoice ${type} ${index + 1}`,
    type,
  }
})

const itemIcons = {
  search: "magnifying-glass",
  upload: "upload",
  download: "download",
} as const

const itemRenderers = {
  renderGridItem: (item: ExampleItem) => <ActionCard itemText={item.label} secondaryText={item.name} icon={itemIcons[item.type]} />,
  renderListItem: (item: ExampleItem) => (
    <ListItem
      itemText={item.label}
      secondaryText={item.name}
      icon={itemIcons[item.type]}
      onClick={() => {
        alert(`${item.label} clicked!`)
      }}
      secondaryActions={[
        {
          icon: "trash-can",
          onClick: () => alert(`${item.label} deleted!`),
          label: "Delete",
        },
      ]}
    />
  ),
}

type BasicExampleProps = { pageSize?: number; data?: ExampleItem[] }

/**
 * A page owns one controller and composes controls, item renderers and pagination.
 * @param pageSize - Optional page size; omitted collections show every match.
 * @param data - Example source data; defaults to the standard configurations.
 */
const BasicExample: FC<BasicExampleProps> = ({ pageSize, data = items }) => {
  const collection = useCollection({ label: "configurations", items: data, ...namedCollection, pageSize, defaultView: "list" })
  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} {...itemRenderers} />
      <CollectionPagination {...collection} />
    </Stack>
  )
}

const meta = {
  title: "Formpipe/Collections/Collection",
  component: BasicExample,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Call useCollection once per page, compose the controls, and supply grid/list item renderers to CollectionLayout. All browsing state resets on unmount. Configure the label once. Rendering, selection and domain actions remain with the caller. Grid mode uses CardGrid container breakpoints and list mode uses RowGrid. Return Row from a list renderer to share content-sized columns; custom row components are supported. Column widths are independent per group. Import the provider stylesheet, Row.css and styles for rendered cards and controls (including ActionIcon.css for row actions).",
      },
    },
  },
} satisfies Meta<typeof BasicExample>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The smallest example: provide items, label/identity accessors and grid/list item renderers. Filtering, natural label sorting and grid/list controls share one state owner.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-24")
    await expect(canvas.getByRole("status")).toHaveTextContent("1 of 24 configurations")
    await expect(canvas.getByText("Invoice download 24")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Clear configurations filter" }))
    await expect(canvas.getByText("Invoice search 1")).toBeVisible()
  },
}

export const Paginated: Story = {
  args: { pageSize: 6 },
  parameters: {
    docs: {
      description: {
        story: "Pagination is opt-in. The entire collection is filtered and sorted before selecting a page; changes to the query reset to page one.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "4" }))
    await expect(canvas.getByText("Showing 19–24 of 24")).toBeVisible()
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-1")
    await expect(canvas.getByText("Showing 1–6 of 11")).toBeVisible()
  },
}

/** Declares group labels and membership once; the controller and layout handle the rest. */
const GroupedExample: FC<BasicExampleProps> = ({ pageSize }) => {
  const collection = useCollection({
    label: "configurations",
    items,
    ...namedCollection,
    pageSize,
    groupings: [
      {
        value: "type",
        label: "Type",
        groups: [
          { key: "search", label: "Searches" },
          { key: "upload", label: "Uploads" },
          { key: "download", label: "Downloads" },
        ],
        getGroupKey: (item) => item.type,
      },
    ],
    defaultGroupBy: "type",
  })
  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} {...itemRenderers} />
      <CollectionPagination {...collection} />
    </Stack>
  )
}

export const OptionalGrouping: Story = {
  render: () => <GroupedExample />,
  parameters: {
    docs: {
      description: {
        story:
          "Declare three ordered groups—Searches, Uploads and Downloads—and one getGroupKey function. The controller derives the groups and CollectionLayout renders their headings automatically. Turning grouping off shows a flat collection. Group order is independent of label sort direction.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Uploads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Downloads", { exact: true })).toBeVisible()
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "invoice")
    await expect(canvas.getAllByRole("status")).toHaveLength(1)
    await expect(canvas.getByRole("status")).toHaveTextContent("24 of 24 configurations")
    await userEvent.clear(canvas.getByRole("textbox", { name: "Filter configurations" }))
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "no matches")
    await expect(canvas.queryByText("Searches", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Downloads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.getAllByRole("button", { name: "Clear filter" })).toHaveLength(1)
    await userEvent.click(canvas.getByRole("button", { name: "Clear filter" }))
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Uploads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Downloads", { exact: true })).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Display options for configurations" }))
    await userEvent.click(dialog.getByRole("switch", { name: "Group by type" }))
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByText("Searches", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Downloads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.getByText("Invoice search 1")).toBeVisible()
    await expect(canvas.getByText("Invoice upload 2")).toBeVisible()
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
  },
}

export const GroupedPagination: Story = {
  render: () => <GroupedExample pageSize={6} />,
  parameters: {
    docs: {
      description: {
        story:
          "Pages count items across the whole collection. A group can span pages, with its heading repeated where needed. Page two crosses from Searches into Uploads; page three crosses from Uploads into Downloads.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "2" }))
    await expect(canvas.getByText("Showing 7–12 of 24")).toBeVisible()
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Uploads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Invoice search 19")).toBeVisible()
    await expect(canvas.getByText("Invoice upload 2")).toBeVisible()
    await expect(canvas.queryByText("Invoice search 1")).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "3" }))
    await expect(canvas.queryByText("Searches", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.getByText("Uploads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Downloads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "4" }))
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.getByText("Downloads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Invoice download 24")).toBeVisible()
  },
}

/** Demonstrates a detached filter using the same controller as the body controls and results. */
const HeaderFilterExample: FC = () => {
  const collection = useCollection({ label: "configurations", items, ...namedCollection })
  return (
    <Stack>
      <header>
        <SectionHeader
          leftSection={[
            <Title key={"title"} order={2}>
              Configurations
            </Title>,
          ]}
          rightSection={[<CollectionFilter key={"filter"} {...collection} />]}
        />
      </header>
      <aside aria-label={"Presentation controls"}>
        <SectionHeader rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]} />
      </aside>
      <main aria-label={"Configuration results"}>
        <CollectionLayout {...collection} {...itemRenderers} />
      </main>
    </Stack>
  )
}

export const DetachedHeaderFilter: Story = {
  render: () => <HeaderFilterExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const results = within(canvas.getByRole("main", { name: "Configuration results" }))
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "no matches")
    await expect(results.getByRole("status")).toHaveTextContent("0 of 24 configurations")
    await expect(results.getByText("There are no configurations matching that search term.")).toBeVisible()
    await expect(within(canvas.getByRole("banner")).queryByRole("status")).not.toBeInTheDocument()
    await expect(within(canvas.getByRole("complementary")).queryByRole("status")).not.toBeInTheDocument()
    await userEvent.click(results.getByRole("button", { name: "Clear filter" }))
    await expect(canvas.getByRole("textbox", { name: "Filter configurations" })).toHaveValue("")
    await expect(results.getByText("Invoice search 1")).toBeVisible()
  },
  parameters: {
    docs: {
      description: {
        story:
          "Call useCollection once and place search, display options and results independently. SectionHeader arranges controls; CollectionLayout keeps counts and empty messages beside the results.",
      },
    },
  },
}

/** Selection remains outside the collection so filtering and pagination do not discard it. */
const SelectionExample: FC = () => {
  const [selected, setSelected] = useState<string[]>([])
  const collection = useCollection({ label: "configurations", items, ...namedCollection, pageSize: 6 })
  const renderItem = (item: ExampleItem) => (
    <CheckboxCard
      label={item.label}
      value={item.name}
      checked={selected.includes(item.name)}
      onChange={(checked) => setSelected((current) => (checked ? [...current, item.name] : current.filter((name) => name !== item.name)))}
    />
  )
  return (
    <Stack>
      <Text role={"status"}>Selected: {selected.length}</Text>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} renderGridItem={renderItem} renderListItem={renderItem} />
      <CollectionPagination {...collection} />
    </Stack>
  )
}

export const WithSelection: Story = {
  render: () => <SelectionExample />,
  parameters: { docs: { description: { story: "The consumer owns selected IDs. Selection survives filtering, paging and switching between grid and list." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("checkbox", { name: "Invoice download 3-CheckboxCard" }))
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-24")
    await userEvent.click(canvas.getByRole("checkbox", { name: "Invoice download 24-CheckboxCard" }))
    await expect(canvas.getByText("Selected: 2")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Clear configurations filter" }))
    await expect(canvas.getByRole("checkbox", { name: "Invoice download 3-CheckboxCard" })).toHaveAttribute("aria-checked", "true")
  },
}

/** Shows the standard empty-source message, including while a search is entered. */
const EmptyExample: FC = () => {
  const collection = useCollection<ExampleItem>({ label: "configurations", items: [], ...namedCollection })
  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} {...itemRenderers} />
    </Stack>
  )
}

export const EmptyCollection: Story = {
  render: () => <EmptyExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "invoice")
    await expect(canvas.getByText("No configurations yet.")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Clear filter" })).not.toBeInTheDocument()
    await expect(canvas.queryByText("No Results Found")).not.toBeInTheDocument()
    await expect(canvas.queryByText("Invoice search 1")).not.toBeInTheDocument()
    await userEvent.clear(canvas.getByRole("textbox", { name: "Filter configurations" }))
    await expect(canvas.getByText("No configurations yet.")).toBeVisible()
  },
}

const longLabelItems: ExampleItem[] = [
  {
    name: "long-configuration",
    label: "Invoice reconciliation configuration with a very long descriptive label for finance and operations teams",
    type: "search",
  },
  { name: "unbroken-configuration", label: "UnbrokenConfigurationLabel".repeat(6), type: "upload" },
]

export const LongLabels: Story = {
  args: { data: longLabelItems },
  parameters: {
    docs: {
      description: { story: "List items retain their full accessible headings while long labels are constrained to the available width in both views." },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const item of longLabelItems) {
      await expect(canvas.getByText(item.label)).toBeVisible()
      await expect(canvas.getByRole("heading", { name: item.label })).toBeVisible()
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
    await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Display options for configurations" }))
    await userEvent.click(dialog.getByRole("button", { name: "Toggle Grid View" }))
    await userEvent.keyboard("{Escape}")
    for (const item of longLabelItems) {
      await expect(canvas.getByRole("heading", { name: item.label })).toBeVisible()
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
  },
}

/** Minimal row states expose data attributes without card decoration. */
const RowStatesExample: FC = () => {
  const [opened, setOpened] = useState("")
  const [edited, setEdited] = useState("")
  const actions: FormpipeMenuItem[] = [{ label: "Edit", icon: "pen-to-square", onClick: () => setEdited("Invoice") }]
  return (
    <Stack>
      <ListItem icon={"file"} itemText={"Invoice"} secondaryText={"invoice"} active modified onClick={() => setOpened("Invoice")} secondaryActions={actions} />
      <ListItem icon={"file"} itemText={"Disabled invoice"} disabled onClick={() => setOpened("Disabled invoice")} secondaryActions={actions} />
      <ListItem icon={"file"} itemText={"Display-only invoice"} secondaryText={"No primary action"} />
      <Text>Opened: {opened || "none"}</Text>
      <Text>Edited: {edited || "none"}</Text>
    </Stack>
  )
}

export const MinimalRows: Story = {
  render: () => <RowStatesExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole("heading", { name: "Invoice" })
    const primary = heading.closest("button")
    if (!primary) throw new Error("The invoice list item must be clickable")
    await expect(primary).toHaveAttribute("data-type", "item")
    await expect(primary).toHaveAttribute("data-active")
    await expect(primary).toHaveAttribute("data-modified")
    const disabled = canvas.getByRole("heading", { name: "Disabled invoice" })
    await expect(disabled.closest("button")).toBeNull()
    await userEvent.click(disabled)
    await expect(canvas.getByText("Opened: none")).toBeVisible()
    const displayOnly = canvas.getByRole("heading", { name: "Display-only invoice" })
    await expect(displayOnly.closest("button")).toBeNull()
    const row = within(primary)
    primary.focus()
    await userEvent.tab()
    const menu = row.queryByRole("button", { name: "Secondary Actions" })
    if (menu) {
      await userEvent.keyboard("{Enter}")
      await userEvent.click(await within(document.body).findByRole("menuitem", { name: "Edit" }))
    } else {
      await expect(row.getByRole("button", { name: "Edit" })).toHaveFocus()
      await waitFor(() => expect(row.getByRole("button", { name: "Edit" })).toBeVisible())
      await userEvent.keyboard("{Enter}")
    }
    await expect(canvas.getByText("Edited: Invoice")).toBeVisible()
    await expect(canvas.getByText("Opened: none")).toBeVisible()
    primary.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("Opened: Invoice")).toBeVisible()
  },
}
