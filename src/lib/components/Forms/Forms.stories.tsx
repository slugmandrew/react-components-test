import { Checkbox, FileInput, Group, NumberInput, PasswordInput, Stack, Textarea, TextInput } from "@mantine/core"
import { DatePickerInput, DateTimePicker, TimeInput } from "@mantine/dates"
import { Icon } from "lib/components/Icon/Icon"
import { CheckboxCard } from "lib/components/CheckboxCard/CheckboxCard"

/**
 * Example of how forms look when shown together.
 */
const meta = {
  title: "Examples/Forms",
}

export default meta

export const Default = () => (
  <div style={{ width: "20rem" }}>
    <Stack gap={"md"}>
      <TextInput leftSection={<Icon name={"input-text"} />} label="Text Input" description={"The icon here could be used for DM key input fields"} />
      <NumberInput leftSection={<Icon name={"input-numeric"} />} label="Number Input" description={"The icon here could be used for DM key input fields"} />
      <PasswordInput label="Password Input" />
      <Checkbox.Group label="Checkbox Group">
        <Group mt="xs">
          <Checkbox label="Option 1" value="1" />
          <Checkbox label="Option 2" value="2" />
          <Checkbox label="Option 3" value="3" />
        </Group>
      </Checkbox.Group>
      <CheckboxCard defaultChecked={false} label="Checkbox Card" description="This is a checkbox card" onChange={console.log} />
      <Textarea label="Text Area" />
      <DatePickerInput label="Date Picker" />
      <TimeInput label="Time Input" />
      <DateTimePicker label="Date Time Picker" />
      <FileInput label="File Input" />
    </Stack>
  </div>
)
