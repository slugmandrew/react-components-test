import { FC } from "react"
import { Title } from "components/Title/Title"
import { Stack } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"

export const MultiSelectPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Stack>
      <Title>MultiSelect Showcase</Title>
    </Stack>
  )
}
