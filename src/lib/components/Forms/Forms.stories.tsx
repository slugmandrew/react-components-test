import { Checkbox, FileInput, Group, JsonInput, MultiSelect, NumberInput, PasswordInput, Radio, Select, SimpleGrid, Textarea, TextInput } from "@mantine/core"
import { DatePickerInput, DateTimePicker, TimeInput } from "@mantine/dates"
import { Icon } from "lib/components/Icon/Icon"
import { CheckboxCard } from "lib/components/CheckboxCard/CheckboxCard"
import { Dropdown } from "lib/components/Dropdown/Dropdown"
import { useState } from "react"
import { FormpipeInputVariant } from "global/types"

/**
 * Example of how forms look when shown together.
 */
const meta = {
  title: "Examples/Forms",
}

export default meta

export const Default = () => {
  const [variant, setVariant] = useState<FormpipeInputVariant>("outline")
  return (
    <div>
      <Radio.Group value={variant} onChange={(val) => setVariant(val as FormpipeInputVariant)} label={"Set Variant"} pb={"lg"}>
        <Group mt="xs">
          <Radio value="default" label={"Default"} />
          <Radio value="outline" label={"Outline"} />
          <Radio value="filled" label={"Filled"} />
          <Radio value="unstyled" label={"Unstyled"} />
        </Group>
      </Radio.Group>

      <SimpleGrid cols={{ base: 1, sm: 2 }} maw={"50rem"}>
        <TextInput
          variant={variant}
          leftSection={<Icon name={"input-text"} />}
          label="Text Input"
          description={"The icon here could be used for DM key input fields"}
        />
        <NumberInput
          variant={variant}
          leftSection={<Icon name={"input-numeric"} />}
          label="Number Input"
          description={"The icon here could be used for DM key input fields"}
        />
        <PasswordInput variant={variant} label="Password Input" />
        <DatePickerInput variant={variant} label="Date Picker" />
        <TimeInput variant={variant} label="Time Input" />
        <DateTimePicker variant={variant} label="Date Time Picker" />
        <FileInput variant={variant} label="File Input" />
        <Select variant={variant} label="Select" data={["Option 1", "Option 2", "Option 3"]} />
        <MultiSelect variant={variant} label="Multi Select" data={["Option 1", "Option 2", "Option 3"]} rightSection={null} clearable />
        <Dropdown
          variant={variant}
          label="Dropdown"
          data={[
            { value: "1", label: "Option 1" },
            { value: "2", label: "Option 2" },
            { value: "3", label: "Option 3" },
          ]}
        />
        <Textarea variant={variant} label="Text Area" />
        <JsonInput variant={variant} label="JSON Input" />
        <Checkbox.Group label="Checkbox Group">
          <Group mt="xs">
            <Checkbox label="Option 1" value="1" />
            <Checkbox label="Option 2" value="2" />
            <Checkbox label="Option 3" value="3" />
          </Group>
        </Checkbox.Group>
        <CheckboxCard defaultChecked={false} label="Checkbox Card" description="This is a checkbox card" onChange={console.log} />
      </SimpleGrid>
    </div>
  )
}
