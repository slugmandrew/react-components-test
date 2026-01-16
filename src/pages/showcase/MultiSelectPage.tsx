import { FC } from "react"
import { Title } from "components/Title/Title"
import { MultiSelect, Stack } from "@mantine/core"

export const MultiSelectPage: FC = () => {
  // Just some sample data for the select options
  const data = ["React", "Angular", "Vue", "Svelte"]

  return (
    <Stack>
      <Title>MultiSelect Showcase</Title>
      <MultiSelect label="MultiSelect One" placeholder="Pick value from select one" data={data} />
      <MultiSelect label="MultiSelect Two" placeholder="Pick value from select two" data={data} />
    </Stack>
  )
}
