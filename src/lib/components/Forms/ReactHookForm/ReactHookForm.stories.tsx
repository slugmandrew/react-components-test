import { Controller, useForm } from "react-hook-form"
import { Checkbox, Group, JsonInput, NumberInput, Stack, TextInput, Title } from "@mantine/core"
import { DatePickerInput } from "@mantine/dates"
import { Button } from "lib/components/Button/Button"
import React, { useState } from "react"
import { onePerson, Person } from "storybook/mixins"
import { WrappedTextInput } from "./WrappedTextInput"
import { CheckboxCard } from "lib/components/CheckboxCard/CheckboxCard"

const meta = {
  title: "Examples/React Hook Form",
  // component: ReactHookForm,
  parameters: {
    layout: "centered",
  },
}

export default meta

const RHF = () => {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Person>({
    mode: "onSubmit",
    defaultValues: onePerson,
  })

  const [data, setData] = useState<Person>()

  return (
    <Stack gap={"md"} w={400}>
      <Title order={3}>React Hook Form</Title>
      <Controller control={control} name={"id"} render={({ field }) => <NumberInput label={"ID"} {...field} />} />
      <TextInput label={"Name"} {...register("name", { minLength: { value: 3, message: "Name must be 3 characters long" } })} error={errors.name?.message} />
      <WrappedTextInput
        register={register}
        options={{ minLength: { value: 3, message: "Name must be 3 characters long" } }}
        control={control}
        errors={errors}
        name={"name"}
        label={"Name"}
      />
      <Controller control={control} name={"dob"} render={({ field }) => <DatePickerInput label={"Date of Birth"} {...field} />} />
      <Controller control={control} name={"country"} render={({ field }) => <TextInput label={"Country"} {...field} />} />
      <Controller control={control} name={"favouriteNumber"} render={({ field }) => <NumberInput label={"Favourite Number"} {...field} />} />
      <TextInput label={"Email"} {...register("email", { pattern: { value: /^\S+@\S+$/, message: "Email must be valid" } })} error={errors.email?.message} />
      <TextInput label={"Bio"} {...register("bio")} />
      <Controller
        control={control}
        name={"available"}
        render={({ field }) => <CheckboxCard {...field} value={"available"} stacked checked={field.value} label={"Available?"} />}
      />
      <Controller
        control={control}
        name={"available"}
        render={({ field: { onChange, value } }) => <Checkbox label={"Available?"} onChange={onChange} checked={value} />}
      />
      <Group justify={"space-between"}>
        <Button onClick={handleSubmit((data) => setData(data))}>Submit</Button>
        <Button variant={"outline"} onClick={() => reset()}>
          Reset
        </Button>
      </Group>
      <JsonInput rows={12} formatOnBlur value={JSON.stringify(data, null, 2)} />
    </Stack>
  )
}

export const Default = () => {
  return <RHF />
}
