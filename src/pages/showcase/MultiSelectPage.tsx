import { FC, ReactNode, useState } from "react"
import { MultiSelect, Stack } from "@mantine/core"
import { Page } from "components/Page/Page"

export const MultiSelectPage: FC = () => {
  // Just some sample data for the select options
  const data = ["React", "Angular", "Vue", "Svelte"]

  const [values, setValues] = useState<string[]>([])

  const checkError: () => ReactNode = () => {
    const hasInvalid = values.some((v) => v !== "React")
    return hasInvalid ? "Wrong Framework" : null
  }

  return (
    <Page
      header={{
        title: "MultiSelect Showcase",
        description: "This is a showcase of the MultiSelect component",
        highlight: "MultiSelect",
      }}>
      <MultiSelect label="MultiSelect One" placeholder="Pick value from select one" data={data} />
      <MultiSelect label="MultiSelect Two" placeholder="Pick value from select two" data={data} />
      <MultiSelect label="MultiSelect With Validation" data={data} value={values} onChange={(values) => setValues(values)} required error={checkError()} />
      <MultiSelect label="Searchable" placeholder="Pick value from select" data={data} searchable />
    </Page>
  )
}
