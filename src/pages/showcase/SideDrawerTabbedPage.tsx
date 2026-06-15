import { FC } from "react"
import { Title } from "components/Title/Title"
import { Checkbox, Group, Stack, Text, TextInput } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Button } from "components/Button/Button"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"
import { SideDrawerTabbed } from "components/SideDrawerTabbed/SideDrawerTabbed"
import { useSideDrawer } from "../../lib/hooks/useSideDrawer"
import { Page } from "components/Page/Page"

export const SideDrawerTabbedPage: FC = () => {
  const toast = useSimpleToast()
  const { open, close } = useSideDrawer("tabbed", "right")

  const closeWithToast = () => {
    toast("Closed SideDrawerTabbed")
    close()
  }

  return (
    <Page
      header={{
        title: "SideDrawerTabbed Showcase",
        description: "This is a showcase of the SideDrawerTabbed component.",
        highlight: "SideDrawerTabbed",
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
          Open SideDrawerTabbed
        </Button>
        <Button variant={"outline"} onClick={() => toast("You lemon!", "This button exists to ensure we can select the one inside the side drawer.")}>
          Button
        </Button>
      </Group>
      <Stack>
        <TextInput label="Input Field" placeholder="Type something..." value={"This is another red herring!"} />
        <Checkbox label="Checkbox Field" checked />
        <CheckboxCard label="Checkbox Card Field" checked />
      </Stack>
      <SideDrawerTabbed
        location={"right"}
        expandable
        tabs={[
          {
            id: "tab1",
            title: "Tab One",
            content: (
              <Stack>
                <Text>Just a basic side drawer tabbed for demonstration purposes.</Text>
                <Button variant={"outline"} onClick={() => toast("Button inside SideDrawerTabbed clicked")}>
                  Button
                </Button>
                <TextInput label="Input Field" placeholder="Type something..." defaultValue={"This is inside the side drawer tabbed"} />
                {/* Needs to be unchecked to differentiate from the one on the main page */}
                <Checkbox label="Checkbox Field" />
                <CheckboxCard label="Checkbox Card Field" />
              </Stack>
            ),
            footer: {
              content: (
                <Group grow>
                  <Button variant={"outline"} onClick={closeWithToast}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      toast("Confirmed SideDrawerTabbed")
                      close()
                    }}>
                    Confirm
                  </Button>
                </Group>
              ),
            },
          },
          { id: "tab2", title: "Tab Two", content: "This is tab two's content" },
          { id: "tab3", title: "Tab Three", content: "This is tab three's content" },
        ]}
        name={"tabbed"}
        onClose={closeWithToast}
      />
    </Page>
  )
}
