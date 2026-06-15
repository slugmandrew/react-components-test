import { FC } from "react"
import { Checkbox, Group, MultiSelect, Select, Stack, Text, TextInput } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Button } from "components/Button/Button"
import { SideDrawer } from "components/SideDrawer/SideDrawer"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"
import { useSideDrawer } from "../../lib/hooks/useSideDrawer"
import { Page } from "components/Page/Page"

export const SideDrawerPage: FC = () => {
  const toast = useSimpleToast()
  const { open, close } = useSideDrawer("basic", "right")

  const closeWithToast = () => {
    toast("Closed SideDrawer")
    close()
  }

  return (
    <Page
      header={{
        title: "SideDrawer Showcase",
        highlight: "SideDrawer",
        description: "This is a showcase of the SideDrawer component.",
        rightSection: [
          <Button
            variant={"subtle"}
            onClick={() => toast("Wrong Cancel Button!", "This button exists to ensure we can select the one inside the side drawer.")}>
            Cancel
          </Button>,
          <Button onClick={() => toast("Wrong Confirm Button!", "This button exists to ensure we can select the one inside the side drawer.")}>Confirm</Button>,
        ],
      }}>
      <Group>
        <Button variant={"outline"} onClick={open}>
          Open SideDrawer
        </Button>
        <Button variant={"outline"} onClick={() => toast("You lemon!", "This button exists to ensure we can select the one inside the side drawer.")}>
          Button
        </Button>
      </Group>
      <Stack>
        <TextInput label="Input Field" placeholder="Type something..." value={"This is another red herring!"} />
        <Select label="Select Field" data={["Option 1", "Option 2", "Option 3"]} defaultValue={"Option 2"} placeholder={"Select One"} />
        <MultiSelect
          label="MultiSelect Field"
          data={["Option A", "Option B", "Option C"]}
          defaultValue={["Option A", "Option C"]}
          placeholder={"Select Many"}
        />
        <Checkbox label="Checkbox Field" checked />
      </Stack>
      <SideDrawer
        name={"basic"}
        title="Side Drawer"
        onClose={closeWithToast}
        footer={{
          content: (
            <Group grow>
              <Button variant={"outline"} onClick={closeWithToast}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  toast("Confirmed SideDrawer")
                  close()
                }}>
                Confirm
              </Button>
            </Group>
          ),
        }}>
        <Stack>
          <Text>Just a basic side drawer for demonstration purposes.</Text>
          <Button variant={"outline"} onClick={() => toast("Button inside SideDrawer clicked")}>
            Button
          </Button>
          <TextInput label="Input Field" placeholder="Type something..." defaultValue={"This is inside the side drawer"} />
          <Select label="Select Field" data={["Option 1", "Option 2", "Option 3"]} placeholder={"Select One"} />
          <MultiSelect label="MultiSelect Field" data={["Option A", "Option B", "Option C"]} placeholder={"Select Many"} />
          {/* Needs to be unchecked to differentiate from the one on the main page */}
          <Checkbox label="Checkbox Field" />
          <CheckboxCard label="Checkbox Card Field" />
        </Stack>
      </SideDrawer>
    </Page>
  )
}
