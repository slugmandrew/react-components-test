import { FC } from "react"
import { Box, Checkbox, Group, MultiSelect, Select, Stack, Text, TextInput } from "@mantine/core"
import { Button } from "components/Button/Button"
import { SidePanel } from "components/SidePanel/SidePanel"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const SidePanelPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Page
      header={{
        title: "SidePanel Showcase",
        description: "This page showcases the SidePanel component.",
        highlight: "SidePanel",
        rightSection: [
          <Button variant={"subtle"} onClick={() => toast("Wrong Cancel Button!", "This button exists to ensure we can select the one inside the side panel.")}>
            Cancel
          </Button>,
          <Button onClick={() => toast("Wrong Confirm Button!", "This button exists to ensure we can select the one inside the side panel.")}>Confirm</Button>,
        ],
      }}>
      <Button variant={"outline"} onClick={() => toast("You lemon!", "This button exists to ensure we can select the one inside the side panel.")}>
        Button
      </Button>
      <Box style={{ display: "flex", minHeight: 480, border: "1px solid var(--border-color)" }}>
        <SidePanel
          title={"Side Panel"}
          collapsedTitle={"Filters"}
          side={"left"}
          footer={{
            content: (
              <Group grow>
                <Button variant={"outline"} onClick={() => toast("Cancelled SidePanel")}>
                  Cancel
                </Button>
                <Button onClick={() => toast("Confirmed SidePanel")}>Confirm</Button>
              </Group>
            ),
          }}>
          <Stack>
            <Text>Just a basic side panel for demonstration purposes.</Text>
            <Button variant={"outline"} onClick={() => toast("Button inside SidePanel clicked")}>
              Button
            </Button>
            <TextInput label="Input Field" placeholder="Type something..." defaultValue={"This is inside the side panel"} />
            <Select label="Select Field" data={["Option 1", "Option 2", "Option 3"]} placeholder={"Select One"} />
            <MultiSelect label="MultiSelect Field" data={["Option A", "Option B", "Option C"]} placeholder={"Select Many"} />
            {/* Needs to be unchecked to differentiate from the one outside the panel. */}
            <Checkbox label="Checkbox Field" />
          </Stack>
        </SidePanel>
        <Stack p={"lg"}>
          <Text>This content sits beside the in-flow side panel.</Text>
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
      </Box>
    </Page>
  )
}
