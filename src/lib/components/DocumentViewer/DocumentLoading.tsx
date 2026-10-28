import { FC } from "react"
import { Center, Group, Loader, Text } from "@mantine/core"

/** Accessible loading status shared by document previews and lazy PDF loading. */
export const DocumentLoading: FC = () => (
  <Center h="100%" role="status">
    <Group gap="sm">
      <Loader size="sm" />
      <Text size="sm">Loading document…</Text>
    </Group>
  </Center>
)
