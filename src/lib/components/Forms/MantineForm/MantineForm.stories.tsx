import { Checkbox, Group, JsonInput, NumberInput, Stack, TextInput } from "@mantine/core"
import { useForm } from "@mantine/form"
import { DatePickerInput } from "@mantine/dates"
import { Button } from "lib/components/Button/Button"
import React, { FC, useState } from "react"
import { FormMode, FormValidateInput } from "@mantine/form/lib/types"
import { onePerson, Person } from "storybook/mixins"
import { CheckboxCard } from "lib/components/CheckboxCard/CheckboxCard"

const meta = {
  title: "Examples/Mantine Form",
  // component: MantineForm,
  parameters: {
    layout: "centered",
  },
}

export default meta

const validate: FormValidateInput<Person> = {
  name: (value) => (value.length < 3 ? "Name must have at least 3 letters" : null),
  email: (value) => (/^\S+@\S+$/.test(value) ? null : "Invalid email"),
}

const MF: FC<{ mode: FormMode }> = ({ mode }) => {
  const form = useForm<Person>({
    mode,
    initialValues: onePerson,
    validate,
  })

  const [data, setData] = useState<Person>()

  return (
    <div style={{ width: "300px" }}>
      <Stack gap={"md"}>
        <NumberInput label={"ID"} {...form.getInputProps("id")} />
        <TextInput label={"Name"} {...form.getInputProps("name")} />
        <DatePickerInput label={"Date of Birth"} {...form.getInputProps("dob")} />
        <TextInput label={"Country"} {...form.getInputProps("country")} />
        <NumberInput label={"Favourite Number"} {...form.getInputProps("favouriteNumber")} />
        <TextInput label={"Email"} {...form.getInputProps("email")} />
        <TextInput label={"Bio"} {...form.getInputProps("bio")} />
        {/* CheckboxCard doesn't seem to work in uncontrolled mode. */}
        <CheckboxCard label={"Available?"} {...form.getInputProps("available", { type: "checkbox" })} />
        <Checkbox label={"Available?"} {...form.getInputProps("available", { type: "checkbox" })} />
        <Group justify={"space-between"}>
          <Button onClick={form.onSubmit((data) => setData(data))}>Submit</Button>
          <Button variant={"outline"} onClick={() => form.reset()}>
            Reset
          </Button>
        </Group>
        <JsonInput rows={10} formatOnBlur value={JSON.stringify(data, null, 2)} />
      </Stack>
    </div>
  )
}

/**
 * In controlled mode, the entire form re-renders on every change.
 */
export const Controlled = () => {
  return <MF mode={"controlled"} />
}

/**
 * In uncontrolled mode, the form only re-renders the changed fields.
 */
export const Uncontrolled = () => {
  return <MF mode={"uncontrolled"} />
}
