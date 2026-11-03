import { Meta, StoryObj } from "@storybook/react-vite"
import { Group, Stack, Text, Title } from "@mantine/core"
import { FC, useState } from "react"
import { expect, userEvent, within } from "storybook/test"
import { ActionCard } from "../ActionCard/ActionCard"
import { CheckboxCard } from "../CheckboxCard/CheckboxCard"
import { Collection, CollectionLayout, CollectionToolbar } from "./Collection"
import { CollectionFilter } from "./CollectionControls"
import { CollectionListRow } from "./CollectionListRow"
import { CollectionPreferences } from "./CollectionPreferences"
import { useCollection } from "../../hooks/useCollection"
import { CollectionView, namedCollection } from "../../utils/collection"

type ExampleItem = { name: string; label: string; type: "search" | "upload" }
const items: ExampleItem[] = Array.from({ length: 24 }, (_, index) => ({
  name: `configuration-${index + 1}`,
  label: `${index % 2 === 0 ? "Invoice search" : "Invoice upload"} ${index + 1}`,
  type: index % 2 === 0 ? "search" : "upload",
}))

type ItemCardProps = { item: ExampleItem; view: CollectionView }

/**
 * Chooses a card or plain row using the view supplied by the collection.
 * @param props.item - Example configuration.
 * @param props.view - Shared grid/list preference.
 */
const ItemCard: FC<ItemCardProps> = ({ item, view }) => {
  const Card = view === "grid" ? ActionCard : CollectionListRow
  return <Card text={item.label} secondaryText={item.name} icon={item.type === "search" ? "magnifying-glass" : "upload"} />
}

type BasicExampleProps = { pageSize?: number }

/**
 * Minimal use of the Collection shell; callers own item rendering and actions.
 * @param props.pageSize - Optional page size; omitted collections show every match.
 */
const BasicExample: FC<BasicExampleProps> = ({ pageSize }) => (
  <Collection id="storybook-basic" label="configurations" items={items} {...namedCollection} pageSize={pageSize}>
    {(visible, view) => visible.map((item) => <ItemCard key={item.name} item={item} view={view} />)}
  </Collection>
)

const meta = {
  title: "Formpipe/Collections/Collection",
  component: BasicExample,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Use Collection for a complete browsing surface, or useCollection with the exported controls when layout and grouping belong to the page. Configure the label once. Rendering, selection and domain actions remain with the caller. Import @formpipe/react-components/Collection.css and CollectionListRow.css alongside the normal library theme stylesheet.",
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
          "The smallest example: provide items, label/identity accessors and a render callback. Filtering, natural label sorting and grid/list controls share one state owner.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-24")
    await expect(canvas.getByRole("status")).toHaveTextContent("1 of 24 configurations")
    await expect(canvas.getByText("Invoice upload 24")).toBeVisible()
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

/** Keeps grouping presentation in the page while the hook owns filtering and within-group sorting. */
const GroupedExample: FC = () => {
  const collection = useCollection({
    id: "storybook-grouped",
    label: "configurations",
    items,
    ...namedCollection,
    groupings: [{ value: "type", label: "Type", getGroupOrder: (item) => (item.type === "search" ? 0 : 1) }],
    defaultGroupBy: "type",
  })
  const groups =
    collection.groupBy === "type"
      ? [
          { label: "Searches", items: collection.items.filter((item) => item.type === "search") },
          { label: "Uploads", items: collection.items.filter((item) => item.type === "upload") },
        ]
      : [{ label: "All configurations", items: collection.items }]
  return (
    <Stack>
      <CollectionToolbar collection={collection} />
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <Stack key={group.label} component="section" aria-label={group.label}>
            <Title order={3}>{group.label}</Title>
            <CollectionLayout view={collection.view}>
              {group.items.map((item) => (
                <ItemCard key={item.name} item={item} view={collection.view} />
              ))}
            </CollectionLayout>
          </Stack>
        ))}
    </Stack>
  )
}

export const OptionalGrouping: Story = {
  render: () => <GroupedExample />,
  parameters: {
    docs: {
      description: {
        story:
          "The page declares a type grouping and renders its headings. Turn Group by type off to display one mixed collection. Group order is independent of label sort direction.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("heading", { name: "Searches" })).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Display options for configurations" }))
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Display options for configurations" }))
    await userEvent.click(dialog.getByRole("switch", { name: "Group by type" }))
    await userEvent.keyboard("{Escape}")
    await expect(canvas.getByRole("heading", { name: "All configurations" })).toBeVisible()
  },
}

/** Demonstrates a detached filter using the same controller as the body controls and results. */
const HeaderFilterExample: FC = () => {
  const collection = useCollection({ id: "storybook-header", label: "configurations", items, ...namedCollection })
  return (
    <Stack>
      <Group component="header" justify="space-between">
        <Title order={2}>Configurations</Title>
        <CollectionFilter collection={collection} />
      </Group>
      <CollectionToolbar collection={collection} filterInHeader />
      <CollectionLayout view={collection.view}>
        {collection.items.map((item) => (
          <ItemCard key={item.name} item={item} view={collection.view} />
        ))}
      </CollectionLayout>
    </Stack>
  )
}

export const DetachedHeaderFilter: Story = {
  render: () => <HeaderFilterExample />,
  parameters: {
    docs: {
      description: {
        story: "Call useCollection once, then pass its controller to the header filter, body toolbar and results. filterInHeader prevents a duplicate filter.",
      },
    },
  },
}

/** Selection remains outside the collection so filtering and pagination do not discard it. */
const SelectionExample: FC = () => {
  const [selected, setSelected] = useState<string[]>([])
  return (
    <Stack>
      <Text role="status">Selected: {selected.length}</Text>
      <Collection id="storybook-selection" label="configurations" items={items} {...namedCollection} pageSize={6}>
        {(visible) =>
          visible.map((item) => (
            <CheckboxCard
              key={item.name}
              label={item.label}
              value={item.name}
              checked={selected.includes(item.name)}
              onChange={(checked) => setSelected((current) => (checked ? [...current, item.name] : current.filter((name) => name !== item.name)))}
            />
          ))
        }
      </Collection>
    </Stack>
  )
}

export const WithSelection: Story = {
  render: () => <SelectionExample />,
  parameters: { docs: { description: { story: "The consumer owns selected IDs. Selection survives filtering, paging and switching between grid and list." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("checkbox", { name: "Invoice search 1-CheckboxCard" }))
    await userEvent.type(canvas.getByRole("textbox", { name: "Filter configurations" }), "configuration-24")
    await userEvent.click(canvas.getByRole("checkbox", { name: "Invoice upload 24-CheckboxCard" }))
    await expect(canvas.getByText("Selected: 2")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Clear configurations filter" }))
    await expect(canvas.getByRole("checkbox", { name: "Invoice search 1-CheckboxCard" })).toHaveAttribute("aria-checked", "true")
  },
}

export const SavedPreferences: Story = {
  render: () => (
    <CollectionPreferences applicationId="storybook-collections" username="demo-user">
      <GroupedExample />
    </CollectionPreferences>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Wrap an application's collection pages in CollectionPreferences. Sort, view and grouping persist per origin/applicationId/username; query and page persist only in the mounted provider session. Reload this story to see saved presentation preferences.",
      },
    },
  },
}
