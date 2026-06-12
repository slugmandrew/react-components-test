import { FC, useState } from "react"
import { Title } from "components/Title/Title"
import { Checkbox, Group, MultiSelect, Select, Stack, Text, TextInput } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Button } from "components/Button/Button"
import { useDisclosure } from "@mantine/hooks"
import { ConfirmationModal } from "components/ConfirmationModal/ConfirmationModal"
import { InfoModal } from "components/InfoModal/InfoModal"
import { Page } from "components/Page/Page"

export const ModalPage: FC = () => {
  const toast = useSimpleToast()
  const [confirmationOpened, { open: openConfirmation, close: closeConfirmation }] = useDisclosure(false)
  const [infoOpened, { open: openInfo, close: closeInfo }] = useDisclosure(false)

  const [inputValue, setInputValue] = useState("This is inside the modal")
  const [selectValue, setSelectValue] = useState<string | null>(null)

  return (
    <Page
      header={{
        title: "Modal Showcase",
        description: "This is a showcase of the modals available in the design system.",
        highlight: "Modal",
      }}>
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
        <Select label="Select Field" data={["Option 1", "Option 2", "Option 3"]} defaultValue={"Option 2"} placeholder={"Select One"} />
        <MultiSelect
          label="MultiSelect Field"
          data={["Option A", "Option B", "Option C"]}
          defaultValue={["Option A", "Option C"]}
          placeholder={"Select Many"}
        />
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
          <TextInput
            label="Input Field"
            placeholder="Type something..."
            value={inputValue}
            onChange={(e) => setInputValue(e.currentTarget.value)}
            required
            error={inputValue === "" ? "Required" : null}
          />
          <Select
            label="Select Field"
            data={["Option 1", "Option 2", "Option 3"]}
            placeholder={"Select One"}
            value={selectValue}
            onChange={setSelectValue}
            error={selectValue === "Option 2" ? "Must select Option 1 or 3" : null}
          />
          <MultiSelect label="MultiSelect Field" data={["Option A", "Option B", "Option C"]} placeholder={"Select Many"} />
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
    </Page>
  )
}
