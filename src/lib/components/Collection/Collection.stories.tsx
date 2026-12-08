import { UserCard, UserCardProps } from "../UserCard/UserCard"
import userAvatar from "../../images/pink-hair-girl.png"
import { SectionHeader } from "../SectionHeader/SectionHeader"
import { Meta, StoryObj } from "@storybook/react-vite"
import { Divider, Group, Stack, Text, Title } from "@mantine/core"
import { FC, useState } from "react"
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test"
import { ActionCard, ActionCardProps } from "../ActionCard/ActionCard"
import { CheckboxCard } from "../CheckboxCard/CheckboxCard"
import { CollectionLayout } from "./Collection"
import { CollectionDisplayOptions, CollectionFilter } from "./CollectionControls"
import { CollectionOptions, useCollection } from "../../hooks/useCollection"
import { COLLECTION_PREFERENCES_STORAGE_KEY } from "../../hooks/useCollectionPreferencesStorage"
import { FormpipeMenuItem } from "../../../global/types"
import { CollectionDensity, CollectionView, namedCollection } from "../../utils/collection"
import { ListItem, ListItemProps } from "components/ListItem/ListItem"
import { FeatureStatus } from "components/FeatureStatus/FeatureStatus"
import { ItemStat, ItemStatGroup } from "components/ItemStat/ItemStat"
import { ItemDescription } from "components/ItemDescription/ItemDescription"
import { RowGrid } from "components/RowGrid/RowGrid"
import { CardSectionTitle } from "components/CardSectionTitle/CardSectionTitle"
import { CardFlexWrapper } from "components/CardFlexWrapper/CardFlexWrapper"
import { CardOptionalSection } from "components/CardOptionalSection/CardOptionalSection"

type ExampleDashboardItem = { name: string; label: string; type: "search" | "upload" | "download" }

const items: ExampleDashboardItem[] = Array.from({ length: 24 }, (_, index) => {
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

const descriptions = [null, "A search that exists.", "An upload that allows you to do some really cool stuff, so much so that we need another line", ,]

const getDashboardItemProps: (item: ExampleDashboardItem, density: CollectionDensity) => ActionCardProps | ListItemProps = (
  item: ExampleDashboardItem,
  density: CollectionDensity,
) => {
  const random = Math.random() * 2

  return {
    onClick: () => {
      alert(`${item.label} clicked!`)
    },
    density: density,
    icon: itemIcons[item.type],
    accentColor: item.type === "search" ? "petroleum" : item.type === "upload" ? "brown" : "blue",
    itemText: item.label,
    summary: (
      <Group gap={"lg"} wrap={"nowrap"}>
        <CardFlexWrapper minWidth={200}>
          <ItemStatGroup icon={"file"} minWidth={180}>
            <ItemStat stat={"2"} label={`extended ${random < 0.5 ? "property" : "properties"}`} />
          </ItemStatGroup>
          <ItemStatGroup icon={"key"}>
            <ItemStat stat={"6"} label={"query keys"} />
          </ItemStatGroup>
        </CardFlexWrapper>
        <CardOptionalSection>
          <CardFlexWrapper>
            <ItemStatGroup icon={"bug"}>
              <ItemStat stat={"100%"} label={"bug free"} />
            </ItemStatGroup>
            <ItemStatGroup icon={"folder"}>
              <ItemStat stat={"12"} label={"more things"} />
            </ItemStatGroup>
          </CardFlexWrapper>
        </CardOptionalSection>
      </Group>
    ),
    details: (
      <Stack pt={"md"}>
        <ItemDescription>
          A download that allows you to do some really cool stuff! Now what happens when this is a really long description that needs to wrap to the next line?
        </ItemDescription>
        <ItemStatGroup icon={"file"}>
          <ItemStat stat={"2"} label={"document definitions"} />
        </ItemStatGroup>
        <ItemStatGroup icon={"key"}>
          <ItemStat stat={"6"} label={"query keys"} />
          <ItemStat stat={"9"} label={"result keys"} />
          <ItemStat stat={"0"} label={"editable keys"} />
        </ItemStatGroup>
        <Group>
          {/*<FeatureStatus icon={"eye"} enabled={true} label={"Shows visible documents"} showLabel />*/}
          <FeatureStatus icon={"eye-slash"} enabled={true} label={"Shows hidden documents"} showLabel />
        </Group>
        <Divider />
        <CardSectionTitle color={"blue"}>Available Features</CardSectionTitle>
        <Group>
          <FeatureStatus icon={"file-circle-plus"} enabled={true} label={"Auto-add document definitions"} />
          <FeatureStatus icon={"clock-rotate-left"} enabled={true} label={"View history"} />
          {/*<FeatureStatus icon={"file-download"} enabled={false} label={"Download files"} />*/}
          <FeatureStatus icon={"file-pen"} enabled={false} label={"Replace files"} />
          {/*<FeatureStatus icon={"share"} enabled={false} label={"Share files"} />*/}
          {/*<FeatureStatus icon={"eye-slash"} enabled={true} label={"Hide documents"} />*/}
          <FeatureStatus icon={"eye"} enabled={true} label={"Restore hidden documents"} />
          <FeatureStatus icon={"file-xmark"} enabled={true} label={"Permanently delete documents"} />
        </Group>
      </Stack>
    ),
    secondaryActions: [
      { label: "Edit", icon: "pen-to-square", onClick: () => alert(`${item.label} edited!`) },
      { label: "Delete", icon: "trash-can", onClick: () => alert(`${item.label} deleted!`), color: "red" },
    ],
  }
}

const dashboardItemRenderers = {
  renderGridItem: (item: ExampleDashboardItem, density: CollectionDensity) => <ActionCard {...getDashboardItemProps(item, density)} />,
  renderListItem: (item: ExampleDashboardItem, density: CollectionDensity) => <ListItem {...getDashboardItemProps(item, density)} />,
}

type BasicExampleProps = Pick<CollectionOptions<ExampleDashboardItem>, "availableViews" | "availableDensities"> & {
  batchSize?: number
  data?: ExampleDashboardItem[]
  defaultView?: CollectionView
}

/**
 * A page owns one controller and composes controls and item renderers; the layout offers Show more itself.
 * @param batchSize - Optional number of items shown initially and added by each Show more; defaults to 100.
 * @param data - Example source data; defaults to the standard configurations.
 * @param defaultView - Initial presentation; defaults to list.
 * @param availableViews - Allowed views; defaults to both.
 * @param availableDensities - Allowed densities; defaults to both.
 */
const BasicExample: FC<BasicExampleProps> = ({ batchSize, data = items, defaultView = "list", availableViews, availableDensities }) => {
  const collection = useCollection({
    label: "configurations",
    items: data,
    ...namedCollection,
    batchSize,
    defaultView,
    availableViews,
    availableDensities,
    defaultDensity: "regular",
  })
  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} {...dashboardItemRenderers} />
    </Stack>
  )
}

const meta = {
  title: "Lasernet/Collection",
  component: BasicExample,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Call useCollection once per page, compose the controls, and supply grid/list item renderers to CollectionLayout. Query, sort and page reset on unmount; view, density and grouping are saved to local storage as user preferences, with view and density shared by every collection and grouping remembered per label. Configure the label once. Rendering, selection and domain actions remain with the caller. Grid mode uses CardGrid container breakpoints. List mode stacks items in a bordered RowGrid. Import the provider stylesheet, RowGrid.css and the styles for the cards and controls you render, including ActionIcon.css and SecondaryActions.css for inline actions.",
      },
    },
  },
  // Each story starts from its own defaults rather than preferences saved by a previous story.
  beforeEach: () => {
    window.localStorage.removeItem(COLLECTION_PREFERENCES_STORAGE_KEY)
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

export const ListDensity: Story = {
  args: { batchSize: 6 },
  parameters: {
    docs: {
      description: {
        story:
          "List density switches between Regular and Compact without hiding items already revealed. Both renderers receive density as their second argument and forward it to the item component to reduce spacing and hide supporting text.",
      },
    },
  },
  // play: async ({ canvasElement }) => {
  //   const canvas = within(canvasElement)
  //   const row = canvas.getByRole("heading", { name: "Invoice download 3" }).closest("[data-type]")
  //   const content = row?.firstElementChild
  //   if (!row || !content) throw new Error("Expected a list item with a content wrapper")
  //   const regularHeight = row.getBoundingClientRect().height
  //   const regularPadding = parseFloat(getComputedStyle(content).paddingTop)
  //   await expect(canvas.getByText("configuration-3", { exact: true })).toBeVisible()
  //   await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
  //   const dialog = within(await within(document.body).findByRole("dialog", { name: "Display options for configurations" }))
  //   await userEvent.click(dialog.getByRole("button", { name: "Compact" }))
  //   await userEvent.keyboard("{Escape}")
  //   await expect(row).toHaveAttribute("data-density", "compact")
  //   await expect(canvas.queryByText("configuration-3", { exact: true })).not.toBeInTheDocument()
  //   await expect(canvas.getByRole("heading", { name: "Invoice download 3" })).toBeVisible()
  //   await waitFor(() => expect(row.getBoundingClientRect().height).toBeLessThan(regularHeight))
  //   await expect(parseFloat(getComputedStyle(content).paddingTop)).toBeLessThan(regularPadding)
  //   await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
  //   await userEvent.click(dialog.getByRole("button", { name: "Regular" }))
  //   await userEvent.keyboard("{Escape}")
  //   await expect(row).toHaveAttribute("data-density", "regular")
  //   await expect(canvas.getByText("configuration-3", { exact: true })).toBeVisible()
  //   await expect(canvas.getByText("Showing 6 of 24 configurations")).toBeVisible()
  // },
}

export const GridDensity: Story = {
  args: { batchSize: 6, defaultView: "grid" },
  parameters: {
    docs: {
      description: {
        story:
          "Action cards use the same density control as list rows. Compact cards use less space and hide supporting text while retaining primary and secondary actions.",
      },
    },
  },
  play: ListDensity.play,
}

export const ShowMore: Story = {
  args: { batchSize: 6 },
  parameters: {
    docs: {
      description: {
        story:
          "Collections reveal matches in batches of 100 by default; this example uses batchSize: 6. The entire collection is filtered and sorted first. Show more adds a batch below the items already shown, and changes to the query, sort or grouping return to the first batch.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Showing 6 of 24 configurations")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Show more (18 remaining)" }))
    await expect(canvas.getByText("Showing 12 of 24 configurations")).toBeVisible()
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-1")
    await expect(canvas.getByText("Showing 6 of 11 configurations")).toBeVisible()
  },
}

/** Declares group labels and membership once; the controller and layout handle the rest. */
const GroupedExample: FC<BasicExampleProps> = ({ batchSize }) => {
  const collection = useCollection({
    label: "configurations",
    items,
    ...namedCollection,
    batchSize,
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
      <CollectionLayout {...collection} {...dashboardItemRenderers} />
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
    await userEvent.click(dialog.getByRole("switch", { name: "Type" }))
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByText("Searches", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.queryByText("Downloads", { exact: true })).not.toBeInTheDocument()
    await expect(canvas.getByText("Invoice search 1")).toBeVisible()
    await expect(canvas.getByText("Invoice upload 2")).toBeVisible()
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
  },
}

export const GroupedShowMore: Story = {
  render: () => <GroupedExample batchSize={6} />,
  parameters: {
    docs: {
      description: {
        story:
          "Batches count items across the whole collection, in group order. A group can be partly shown until more is revealed, and later groups appear as their first items are reached. The second batch finishes Searches and starts Uploads; the third finishes Uploads and starts Downloads.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const showMore = () => userEvent.click(canvas.getByRole("button", { name: /^Show more/ }))
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.queryByText("Uploads", { exact: true })).not.toBeInTheDocument()
    await showMore()
    await expect(canvas.getByText("Showing 12 of 24 configurations")).toBeVisible()
    await expect(canvas.getByText("Searches", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Uploads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Invoice search 1")).toBeVisible()
    await expect(canvas.getByText("Invoice search 19")).toBeVisible()
    await expect(canvas.getByText("Invoice upload 2")).toBeVisible()
    await expect(canvas.queryByText("Downloads", { exact: true })).not.toBeInTheDocument()
    await showMore()
    await expect(canvas.getByText("Downloads", { exact: true })).toBeVisible()
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
    await expect(canvas.queryByText("Invoice download 24")).not.toBeInTheDocument()
    await showMore()
    await expect(canvas.getByText("Invoice download 24")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^Show more/ })).not.toBeInTheDocument()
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
        <CollectionLayout {...collection} {...dashboardItemRenderers} />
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

/** Selection remains outside the collection so filtering and showing more do not discard it. */
const SelectionExample: FC = () => {
  const [selected, setSelected] = useState<string[]>([])
  const collection = useCollection({ label: "configurations", items, ...namedCollection, batchSize: 6 })
  const renderItem = (item: ExampleDashboardItem) => (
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
    </Stack>
  )
}

export const WithSelection: Story = {
  render: () => <SelectionExample />,
  parameters: {
    docs: { description: { story: "The consumer owns selected IDs. Selection survives filtering, showing more and switching between grid and list." } },
  },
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
  const collection = useCollection<ExampleDashboardItem>({ label: "configurations", items: [], ...namedCollection })
  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout {...collection} {...dashboardItemRenderers} />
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

const longLabelItems: ExampleDashboardItem[] = [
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
      description: { story: "List items retain their full accessible labels while long labels are constrained to the available width in both views." },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const item of longLabelItems) {
      await expect(canvas.getByText(item.label)).toBeVisible()
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
    await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Display options for configurations" }))
    await userEvent.click(dialog.getByRole("button", { name: "Grid" }))
    await userEvent.keyboard("{Escape}")
    for (const item of longLabelItems) {
      await expect(canvas.getByText(item.label)).toBeVisible()
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
  },
}

/** Minimal row states expose data attributes without card decoration. */
const RowStatesExample: FC = () => {
  const [opened, setOpened] = useState("")
  const [edited, setEdited] = useState("")
  const actions: FormpipeMenuItem[] = [
    { label: "Edit", icon: "pen-to-square", onClick: () => setEdited("Invoice") },
    { label: "Delete", icon: "trash-can", onClick: () => alert("Deleting!"), color: "red" },
  ]
  return (
    <Stack>
      <RowGrid bordered>
        <ListItem icon={"file"} itemText={"Invoice"} summary={"invoice"} active modified onClick={() => setOpened("Invoice")} secondaryActions={actions} />
        <ListItem icon={"file"} itemText={"Disabled invoice"} disabled onClick={() => setOpened("Disabled invoice")} secondaryActions={actions} />
        <ListItem icon={"file"} itemText={"Display-only invoice"} summary={"No primary action"} />
      </RowGrid>
      <Text>Opened: {opened || "none"}</Text>
      <Text>Edited: {edited || "none"}</Text>
    </Stack>
  )
}

export const MinimalRows: Story = {
  render: () => <RowStatesExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByText("Invoice")
    const primary = heading.closest("button")
    if (!primary) throw new Error("The invoice list item must be clickable")
    const surface = primary.closest("[data-list-item]")
    if (!(surface instanceof HTMLElement)) throw new Error("Expected an invoice row")
    await expect(surface).toHaveAttribute("data-type", "item")
    await expect(surface).toHaveAttribute("data-active")
    await expect(primary).toHaveAccessibleDescription("Unsaved changes")
    await expect(surface.querySelector(".mantine-Indicator-indicator")).toBeVisible()
    const disabled = canvas.getByText("Disabled invoice")
    await expect(disabled.closest("button")).toBeDisabled()
    await userEvent.click(disabled)
    await expect(canvas.getByText("Opened: none")).toBeVisible()
    const displayOnly = canvas.getByText("Display-only invoice")
    await expect(displayOnly.closest("button")).toBeNull()
    const row = within(surface)
    primary.focus()
    const menu = row.queryByRole("button", { name: "Secondary Actions" })
    if (menu) {
      await userEvent.tab()
      await userEvent.keyboard("{Enter}")
      await userEvent.click(await within(document.body).findByRole("menuitem", { name: "Edit" }))
    } else {
      // Synthetic hover does not activate CSS :hover. Check callback isolation
      // here; the consumer-helper Playwright tests exercise actual pointer clicks.
      fireEvent.click(row.getByTestId("CardAction-Edit"))
    }
    await expect(canvas.getByText("Edited: Invoice")).toBeVisible()
    await expect(canvas.getByText("Opened: none")).toBeVisible()
    primary.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("Opened: Invoice")).toBeVisible()
  },
}

export const CompactOnly: Story = {
  args: { batchSize: 6, availableDensities: ["compact"] },
  parameters: { docs: { description: { story: 'Set availableDensities: ["compact"] to retain both views while hiding the density selector.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
    const controls = within(canvasElement.ownerDocument.body)
    await expect(controls.queryByRole("button", { name: "Regular" })).not.toBeInTheDocument()
    await expect(controls.queryByRole("button", { name: "Compact" })).not.toBeInTheDocument()
    await userEvent.click(await controls.findByRole("button", { name: "Grid" }))
    await expect(controls.getByRole("button", { name: "Grid" })).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(controls.getByRole("button", { name: "List" }))
    await expect(controls.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true")
    await userEvent.keyboard("{Escape}")
    await expect(canvas.getByText("Invoice download 3")).toBeVisible()
  },
}

export const ListOnly: Story = {
  args: { batchSize: 6, availableViews: ["list"] },
}

export const FixedCompactGrid: Story = {
  args: { batchSize: 6, availableViews: ["grid"], availableDensities: ["compact"] },
}

type ExampleUser = Pick<UserCardProps, "username" | "fullName" | "isAdmin" | "isDeactivated" | "avatarUrl"> & { groups: string[] }

const exampleUsers: ExampleUser[] = [
  { username: "adam.min", fullName: "Adam Min", isAdmin: true, groups: ["Administrators", "Users"] },
  { username: "cherry.pepper", fullName: "Cherry Pepper", avatarUrl: userAvatar, groups: ["Design", "Users"] },
  { username: "dee.sabled", fullName: "Dee Sabled", isDeactivated: true, groups: [] },
  {
    username: "john.doe",
    fullName: "John Doe",
    groups: ["Engineering", "Developers", "Reviewers", "Support", "Users", "Admin Users", "Another Group", "And Another Group"],
  },
  { username: "sam.taylor", fullName: "Sam Taylor the hammer and nailer he is a failer never a mailer", groups: ["Contractors"] },
  { username: "service.account", groups: ["Integrations", "Users"] },
]

/** Demonstrates one user collection with shared filtering, sorting and actions across cards and rows. */
const UserCollectionExample: FC = () => {
  const [activity, setActivity] = useState("No user selected")
  const collection = useCollection({
    label: "users",
    items: exampleUsers,
    getId: (user) => user.username,
    getLabel: (user) => user.username,
    getSearchText: (user) => [user.fullName ?? "", ...user.groups],
    defaultView: "list",
    availableDensities: ["compact"],
    groupings: [
      {
        value: "admin",
        label: "Role",
        groups: [
          { key: "admin", label: "Administrators" },
          { key: "non-admin", label: "Non-administrators" },
        ],
        getGroupKey: (user) => (user.isAdmin ? "admin" : "non-admin"),
      },
    ],
    defaultGroupBy: "admin",
  })
  const getActions = (user: ExampleUser): FormpipeMenuItem[] => [
    { label: "Edit", icon: "pen-to-square", onClick: () => setActivity(`Editing ${user.username}`) },
    { label: "Clone", icon: "copy", onClick: () => setActivity(`Cloning ${user.username}`) },
    { label: "Delete", icon: "trash-can", color: "red", onClick: () => setActivity(`Delete requested for ${user.username}`) },
  ]

  return (
    <Stack>
      <SectionHeader
        leftSection={[<CollectionFilter key={"filter"} {...collection} />]}
        rightSection={[<CollectionDisplayOptions key={"display"} {...collection} />]}
      />
      <CollectionLayout
        {...collection}
        renderGridItem={(user, density) => (
          <UserCard type={"card"} {...user} density={density} onClick={() => setActivity(`Opened ${user.username}`)} secondaryActions={getActions(user)} />
        )}
        renderListItem={(user, density) => (
          <UserCard type={"item"} {...user} density={density} onClick={() => setActivity(`Opened ${user.username}`)} secondaryActions={getActions(user)} />
        )}
      />
      <Text size={"sm"} c={"dimmed"} aria-live={"polite"}>
        {activity}
      </Text>
    </Stack>
  )
}

export const UserGrid: Story = {
  render: () => <UserCollectionExample />,
  parameters: {
    docs: {
      description: {
        story:
          "A user collection using UserCard in grid view and avatar-led ListItem rows. Search matches usernames, full names and groups. Both views share sorting, administrator grouping and actions. Density is fixed to compact.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Display options for users" }))
    await userEvent.click(await within(canvasElement.ownerDocument.body).findByRole("button", { name: "Grid" }))
    await userEvent.keyboard("{Escape}")
    await expect(canvas.getByTestId("UserCard-adam.min")).toHaveAttribute("data-type", "card")
    await expect(canvas.getByText("Non-administrators", { exact: true })).toBeVisible()
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter users" }), "Engineering")
    await expect(canvas.getByTestId("UserCard-john.doe")).toBeVisible()
    await expect(canvas.getByRole("status")).toHaveTextContent("1 of 6 users")
    await userEvent.click(canvas.getByRole("button", { name: "Display options for users" }))
    const controls = within(canvasElement.ownerDocument.body)
    await userEvent.click(await controls.findByRole("button", { name: "List" }))
    await expect(controls.queryByRole("button", { name: "Compact" })).not.toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await expect(canvas.getByTestId("UserCard-john.doe")).toHaveAttribute("data-type", "item")
    const username = canvas.getByText("john.doe")
    await expect(canvas.getByText("John Doe")).toBeVisible()
    await userEvent.click(username)
    await expect(canvas.getByText("Opened john.doe")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Clear users filter" }))
    await expect(within(canvas.getByTestId("UserCard-dee.sabled")).getByTestId("icon-ban")).toBeVisible()
    await expect(canvas.getByText("No groups")).toBeVisible()
    await expect(within(canvas.getByTestId("UserCard-adam.min")).getByTestId("icon-crown")).toBeVisible()
    await expect(canvas.getByText("Non-administrators", { exact: true })).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Display options for users" }))
    await userEvent.click(await controls.findByRole("switch", { name: "Role" }))
    await expect(canvas.queryByText("Non-administrators", { exact: true })).not.toBeInTheDocument()
    await userEvent.click(controls.getByRole("switch", { name: "Role" }))
    await expect(canvas.getByText("Non-administrators", { exact: true })).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
  },
}
