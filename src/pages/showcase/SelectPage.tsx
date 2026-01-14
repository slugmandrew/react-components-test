import { FC } from "react"
import { Title } from "components/Title/Title"
import { Select, Stack } from "@mantine/core"

export const SelectPage: FC = () => {
  // Just some sample data for the select options
  const data = ["React", "Angular", "Vue", "Svelte"]

  return (
    <Stack>
      <Title>Select Showcase</Title>
      <Select label="Select One" placeholder="Pick value from select one" data={data} />
      <Select label="Select Two" placeholder="Pick value from select two" data={data} />
    </Stack>
  )
}
