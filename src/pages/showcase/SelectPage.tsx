import { FC, useState } from "react"
import { Select, Stack } from "@mantine/core"
import { Page } from "components/Page/Page"

export const SelectPage: FC = () => {
  // Just some sample data for the select options
  const data = ["React", "Angular", "Vue", "Svelte"]

  // Used to simulate error state
  const [value, setValue] = useState<string | null>()

  return (
    <Page
      header={{
        title: "Select Showcase",
        description: "This is a showcase of the Select component",
        highlight: "Select",
      }}>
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
    </Page>
  )
}
