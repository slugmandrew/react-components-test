import { Page } from "components/Page/Page"
import { Button } from "components/Button/Button"
import { Meta, StoryObj } from "@storybook/react"
import { ActionIcon } from "components/ActionIcon/ActionIcon"

type Story = StoryObj<typeof Page>

export default {
  title: "Formpipe/Page",
  component: Page,
} satisfies Meta<typeof Page>


export const PageTitle: Story = {
  args: {
    pageTitle: "This is the page title",
    pageHeader: {
      highlight: "title",
      leftSection: [<Button onClick={() => console.log("Click!")}>Click Me</Button>],
      rightSection: [<ActionIcon icon={"envelope"} onClick={() => console.log("You've got mail!")} />],
      secondaryActions: [{icon: "trash-can", label: "Delete", onClick: () => console.log("Deleted!")}]
    }
  }

}
