'use client'

import { FC, PropsWithChildren } from "react"
import {
  Group,
  Text,
  Collapse,
  ActionIcon,
  Popover,
  AccordionChevron,
  List,
  ListItem,
  Card
} from "@mantine/core"
import { useDisclosure, useClickOutside } from '@mantine/hooks';
import { IconType, iconTypeLookup } from "../../global/Constants"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faEllipsisVertical } from "@fortawesome/pro-solid-svg-icons"

/**
 * Panel action callback type
 */
type TPanelAction = {
  label: string
  iconType: IconType
  callback: () => void
}

/**
 * Expandable Panel Props interface
 */
interface IExpandablePanelProps extends PropsWithChildren {
  title: string
  subtitle?: string
  actions?: TPanelAction[]
  disabled?: boolean
  width?: string | number
  fullWidth?: boolean
  collapseOnClickAway?: boolean
  shadow?: boolean
}

/**
 * Expandable Panel
 * @param props - component props
 * @constructor
 */
export const ExpandablePanel: FC<IExpandablePanelProps> = (props) => {
  const { title, subtitle, actions = [], disabled = false, width, fullWidth = false, collapseOnClickAway = false, shadow = true, children } = props
  const [opened, { close, toggle }] = useDisclosure(false)
  const ref = collapseOnClickAway ? useClickOutside(() => close()) : null;

  return (
    <Card w={fullWidth ? "100%" : width} mx="auto" ref={ref} shadow={shadow ? "md" : ""}>
      <Group justify="left" mb={5}>
        <Text size="xl" fw="bold" style={{flexGrow: 1}}>{title}</Text>
        {subtitle && <Text variant="h6">{subtitle}</Text>}
        <ActionIcon onClick={toggle} variant="subtle" aria-label={title} disabled={disabled} color="black">
          <AccordionChevron />
        </ActionIcon>
        {actions.length &&
          <Popover position="bottom" withArrow shadow="md">
            <Popover.Target>
              <ActionIcon variant="subtle" aria-label={title} disabled={disabled} color="black">
                {/* TODO: change to Formpipe Icon component when ready */}
                <FontAwesomeIcon icon={faEllipsisVertical} />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown>
              <List>
                {actions.map((action) =>
                  <ListItem icon={
                     // TODO: change to Formpipe Icon component when ready
                    <FontAwesomeIcon icon={iconTypeLookup(action.iconType)} />
                  }>{action.label}</ListItem>
                )}
              </List>
            </Popover.Dropdown>
          </Popover>}
      </Group>

      <Collapse in={opened}>
        {children}
      </Collapse>
    </Card>
  );
}
