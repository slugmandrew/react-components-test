import { FC } from "react"
import { Title } from "components/Title/Title"
import { Checkbox, Group, Stack, Text, TextInput } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Button } from "components/Button/Button"
import { SideDrawer } from "components/SideDrawer/SideDrawer"
import { useSideDrawer } from "../../lib/hooks/useSideDrawer"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"

export const SideDrawerPage: FC = () => {
  const toast = useSimpleToast()
  const { open, close } = useSideDrawer("basic", "right")

  const closeWithToast = () => {
    toast("Closed SideDrawer")
    close()
  }

  return (
    <Stack>
      <Title>SideDrawer Showcase</Title>
      <Group justify={"space-between"}>
        <Group>
          <Button variant={"outline"} onClick={open}>
            Open SideDrawer
          </Button>
          <Button variant={"outline"} onClick={open}>
            Open SideDrawerTabbed
          </Button>
          <Button variant={"outline"} onClick={() => toast("You lemon!", "This button exists to ensure we can select the one inside the side drawer.")}>
            Button
          </Button>
        </Group>
        <Group>
          <Button
            variant={"subtle"}
            onClick={() => toast("Wrong Cancel Button!", "This button exists to ensure we can select the one inside the side drawer.")}>
            Cancel
          </Button>
          <Button onClick={() => toast("Wrong Confirm Button!", "This button exists to ensure we can select the one inside the side drawer.")}>Confirm</Button>
        </Group>
      </Group>
      <Stack>
        <TextInput label="Input Field" placeholder="Type something..." value={"This is another red herring!"} />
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
          {/* Needs to be unchecked to differentiate from the one on the main page */}
          <Checkbox label="Checkbox Field" />
          <CheckboxCard label="Checkbox Card Field" />
        </Stack>
      </SideDrawer>
    </Stack>
  )
}
