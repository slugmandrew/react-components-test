import { FormpipeSize } from "../../../global/types"
import { FC } from "react"
import { Group, UnstyledButton } from "@mantine/core"
import { ActionIcon } from "components/ActionIcon/ActionIcon"
import classes from "components/DocumentViewer/DocumentViewer.module.css"

type ZoomControlsProps = {
  size: FormpipeSize
  zoomOutFunc: () => void
  zoomOutDisabled?: boolean
  zoomInFunc: () => void
  zoomInDisabled?: boolean
  fitFunc: () => void
  fitDisabled?: boolean
  fitText: string
}
export const ZoomControls: FC<ZoomControlsProps> = ({
  size = "md",
  zoomInFunc,
  zoomInDisabled,
  zoomOutFunc,
  zoomOutDisabled,
  fitFunc,
  fitDisabled,
  fitText,
}) => {
  return (
    <Group gap={0} wrap="nowrap" role="group" aria-label="Zoom controls">
      <ActionIcon size={size} icon="minus" aria-label="Zoom out" tooltip="Zoom out" variant="subtle" disabled={zoomOutDisabled} onClick={zoomOutFunc} />
      <UnstyledButton className={classes.fitWidthButton} disabled={fitDisabled} onClick={fitFunc}>
        {fitText}
      </UnstyledButton>
      <ActionIcon size={size} icon="plus" aria-label="Zoom in" tooltip="Zoom in" variant="subtle" disabled={zoomInDisabled} onClick={zoomInFunc} />
    </Group>
  )
}
