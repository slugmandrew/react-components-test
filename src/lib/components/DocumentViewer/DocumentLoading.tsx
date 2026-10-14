import { Center, Group, Loader, Text } from "@mantine/core"

export const DocumentLoading = () => (
  <Center h="100%" role="status">
    <Group gap="sm">
      <Loader size="sm" />
      <Text size="sm">Loading document…</Text>
    </Group>
  </Center>
)
