import { FC } from "react"
import { Group, Stack, Text } from "@mantine/core"
import { ActionIcon } from "components/ActionIcon/ActionIcon"

export type DocumentPaginationProps = {
  documentsIds: string[]
  currentDocumentIndex: number
  prevFunc: () => void
  prevDisabled: boolean
  nextFunc: () => void
  nextDisabled: boolean
}

export const DocumentPagination: FC<DocumentPaginationProps> = ({ documentsIds, currentDocumentIndex, prevFunc, prevDisabled, nextFunc, nextDisabled }) => {
  return (
    <Group aria-label="Document pagination controls" justify="center" align="center" wrap="nowrap" p={"sm"}>
      <ActionIcon
        variant="subtle"
        size="lg"
        aria-label="Previous document"
        tooltip="Previous document"
        disabled={prevDisabled}
        icon="arrow-left"
        onClick={prevFunc}
      />
      <Stack gap={0} align="center" aria-live="polite" style={{ fontVariantNumeric: "tabular-nums" }}>
        <Text size="md" fw={600}>
          Document {currentDocumentIndex + 1} of {documentsIds.length}
        </Text>
      </Stack>
      <ActionIcon
        variant="subtle"
        size="lg"
        aria-label="Next document"
        tooltip="Next document"
        disabled={nextDisabled}
        icon={"arrow-right"}
        onClick={nextFunc}
      />
    </Group>
  )
}
