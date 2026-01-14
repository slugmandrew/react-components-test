import { FC } from "react"
import { Title } from "components/Title/Title"
import { Stack } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"

export const ModalPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Stack>
      <Title>Modal Showcase</Title>
    </Stack>
  )
}
