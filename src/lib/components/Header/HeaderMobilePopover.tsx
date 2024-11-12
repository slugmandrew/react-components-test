"use client"

import { FC, ReactNode } from "react"
import { Box, Popover } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { useDisclosure } from "@mantine/hooks"

/**
 * Header Mobile Popover props
 * @param rightSection - right section component of parent Header to be rendered in popover
 */
export type HeaderMobilePopoverProps = {
  rightSection: ReactNode
}

/**
 * Header Mobile Popover component that renders header's "right section" on small viewports (below "sm")
 */
export const HeaderMobilePopover: FC<HeaderMobilePopoverProps> = ({ rightSection }) => {
  const [opened, { toggle }] = useDisclosure(false)

  return(
    <Box hiddenFrom={"sm"}>
      <Popover opened={opened} position={"bottom"}>
        <Popover.Target>
          <div>
            <ActionIcon icon={"ellipsis-vertical"} variant={"subtle"} onClick={toggle} />
          </div>
        </Popover.Target>
        <Popover.Dropdown>
          {rightSection}
        </Popover.Dropdown>
      </Popover>
    </Box>
  )
}
