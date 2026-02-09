import { FC, useState } from "react"
import { Title } from "components/Title/Title"
import { Select, Stack } from "@mantine/core"

export const SelectPage: FC = () => {
  // Just some sample data for the select options
  const data = ["React", "Angular", "Vue", "Svelte"]

  // Used to simulate error state
  const [value, setValue] = useState<string | null>()

  return (
    <Stack>
      <Title>Select Showcase</Title>
      <Select label="Select One" placeholder="Pick value from select one" data={data} />
      <Select label="Select Two" placeholder="Pick value from select two" data={data} />
      <Select
        label="Select With Validation"
        data={data}
        value={value}
        onChange={(value) => setValue(value)}
        required
        error={value === "React" || value === undefined ? null : "Wrong Framework"}
      />
    </Stack>
  )
}
