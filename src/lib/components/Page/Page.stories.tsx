import { Page } from "components/Page/Page"
import { Button } from "components/Button/Button"
import { Meta, StoryObj } from "@storybook/react-vite"
import { ActionIcon } from "components/ActionIcon/ActionIcon"
import { SidePanel } from "../SidePanel/SidePanel"
import { Box, Group, Stack, Text } from "@mantine/core"

type Story = StoryObj<typeof Page>

export default {
  title: "Lasernet/Page",
  component: Page,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Page>

export const PageTitle: Story = {
  args: {
    title: "This is the page title",
    header: {
      title: "This is the page title",
      highlight: "title",
      leftSection: [<Button onClick={() => console.log("Click!")}>Click Me</Button>],
      rightSection: [<ActionIcon icon={"envelope"} onClick={() => console.log("You've got mail!")} aria-label={"Inbox"} />],
      secondaryActions: [{ icon: "trash-can", label: "Delete", onClick: () => console.log("Deleted!") }],
    },
    children: <Text>Page content renders below the header.</Text>,
  },
}

export const WithSidePanels: Story = {
  args: {
    title: "Panel layout",
    header: {
      title: "Panel layout",
      highlight: "layout",
      rightSection: [<Button>Main action</Button>],
    },
    leftPanel: (
      <SidePanel title="Filters" side="left" width={400}>
        <Stack>
          <Text size="sm">These filters remain in the page flow.</Text>
          <Button variant="outline">Apply filters</Button>
        </Stack>
      </SidePanel>
    ),
    rightPanel: (
      <SidePanel
        title="Details"
        side="right"
        width={320}
        footer={{
          content: (
            <Group grow>
              <Button variant="outline">Cancel</Button>
              <Button>Save</Button>
            </Group>
          ),
        }}>
        <Stack>
          <Text size="sm">Supporting details can sit on the opposite side without becoming a drawer.</Text>
          <Box h={180} bg="var(--mantine-color-gray-light)" />
        </Stack>
      </SidePanel>
    ),
    children: (
      <Stack>
        <Text>This main content column moves with the page header when panels are present.</Text>
        <Box h={260} bg="var(--mantine-color-gray-light)" />
      </Stack>
    ),
  },
}
