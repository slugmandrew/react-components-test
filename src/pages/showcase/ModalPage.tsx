import { FC } from "react"
import { Title } from "components/Title/Title"
import { Checkbox, Group, Stack, Text, TextInput } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Button } from "components/Button/Button"
import { useDisclosure } from "@mantine/hooks"
import { ConfirmationModal } from "components/ConfirmationModal/ConfirmationModal"
import { InfoModal } from "components/InfoModal/InfoModal"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"

export const ModalPage: FC = () => {
  const toast = useSimpleToast()
  const [confirmationOpened, { open: openConfirmation, close: closeConfirmation, toggle: toggleConfirmation }] = useDisclosure(false)
  const [infoOpened, { open: openInfo, close: closeInfo, toggle: toggleInfo }] = useDisclosure(false)

  return (
    <Stack>
      <Title>Modal Showcase</Title>
      <Group justify={"space-between"}>
        <Group>
          <Button variant={"outline"} onClick={openConfirmation}>
            Open ConfirmationModal
          </Button>
          <Button variant={"outline"} onClick={openInfo}>
            Open InfoModal
          </Button>
          <Button variant={"outline"} onClick={() => toast("You lemon!", "This button exists to ensure we can select the one inside the modal.")}>
            Button
          </Button>
        </Group>
        <Group>
          <Button variant={"subtle"} onClick={() => toast("Wrong Cancel Button!", "This button exists to ensure we can select the one inside the modal.")}>
            Cancel
          </Button>
          <Button onClick={() => toast("Wrong Confirm Button!", "This button exists to ensure we can select the one inside the modal.")}>Confirm</Button>
        </Group>
      </Group>
      <Stack>
        <TextInput label="Input Field" placeholder="Type something..." value={"This is another red herring!"} />
        <Checkbox label="Checkbox Field" checked />
      </Stack>
      <ConfirmationModal
        title="Confirmation Modal"
        opened={confirmationOpened}
        onCancel={() => {
          toast("Closed ConfirmationModal")
          closeConfirmation()
        }}
        onConfirm={() => {
          toast("Confirmed ConfirmationModal")
          closeConfirmation()
        }}>
        <Stack>
          <Text>Are you sure you want to proceed?</Text>
          <Button variant={"outline"} onClick={() => toast("Button inside ConfirmationModal clicked")}>
            Button
          </Button>
          <TextInput label="Input Field" placeholder="Type something..." defaultValue={"This is inside the modal"} />
          {/* Needs to be unchecked to differentiate from the one on the main page */}
          <Checkbox label="Checkbox Field" />
        </Stack>
      </ConfirmationModal>
      <InfoModal
        title="Info Modal"
        opened={infoOpened}
        onClose={() => {
          toast("Closed InfoModal")
          closeInfo()
        }}>
        Just some information for you.
      </InfoModal>
    </Stack>
  )
}
