'use client'

import { FC, useState, PropsWithChildren } from "react"
import {
  Box,
  Group,
  Title,
  TitleOrder,
  Text,
  Collapse,
  ActionIcon,
  Popover,
  List,
  ListItem,
  Card,
  useMantineTheme,
  Divider
} from "@mantine/core"
import { useDisclosure, useClickOutside } from "@mantine/hooks"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faEllipsisVertical, faChevronDown, faChevronUp } from "@fortawesome/pro-solid-svg-icons"
import { Button } from '../Button/Button'
import classes from "./ExpandablePanel.module.css"
import { IconType, iconTypeLookup } from "../../global/Constants"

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
type TExpandablePanelProps = {
  title: string
  titleOrder?: TitleOrder
  subtitle?: string
  subtitleOrder?: TitleOrder
  panelIcon: IconType
  actions?: TPanelAction[]
  actionButtons?: TPanelAction[]
  disabled?: boolean
  width?: string | number
  fullWidth?: boolean
  collapseOnClickAway?: boolean
  shadow?: boolean
} & PropsWithChildren

/**
 * Expandable Panel
 *
 * @param title - panel title
 * @param titleOrder - number 1 - 6 to indicate which size title should be (h1 - h6)
 * @param subtitle - panel subtitle
 * @param subtitleOrder - number 1 - 6 to indicate which size subtitle should be (h1 - h6)
 * @param panelIcon - panel main icon to be displayed next to title
 * @param actions - panel action callbacks to be displayed in panel popover menu
 * @param actionButtons - buttons displayed on left hand side of panel next to title
 * @param disabled - panel expansion disabled
 * @param width - desired width of panel, either number or string (i.e. "200px")
 * @param fullWidth - panel will fill 100% width of container
 * @param collapseOnClickAway - panel will collapse when user clicks off
 * @param shadow - panel will have shadow
 * @param children - child node(s)
 */
export const ExpandablePanel: FC<TExpandablePanelProps> = ({
  title,
  titleOrder = 5,
  subtitle,
  subtitleOrder = 6,
  panelIcon,
  actions = [],
  actionButtons= [],
  disabled = false,
  width= "auto",
  fullWidth = false,
  collapseOnClickAway = false,
  shadow = true,
  children
}) => {
  const theme = useMantineTheme()
  const [opened, { close, toggle }] = useDisclosure(false)
  const [popoverOpened, { close: closePopover, toggle: togglePopover }] = useDisclosure(false)
  const [popoverControl, setPopoverControl] = useState<HTMLElement | null>(null)
  const [popoverDropdown, setPopoverDropdown] = useState<HTMLElement | null>(null)
  const ref = useClickOutside(() => collapseOnClickAway ? close() : null )
  useClickOutside(() => closePopover(), null, [popoverControl, popoverDropdown] )

  /**
   * Handle registered action clicks
   * @param callback - registered callback handler of clicked action
   */
  const handleActionClick = (callback: () => void) => {
    callback && callback()
    closePopover()
  }

  return (
    <Card ref={ref} w={fullWidth ? "100%" : width} shadow={shadow ? "md" : ""}>
      <Group justify="left" wrap="nowrap">
        <FontAwesomeIcon icon={iconTypeLookup(panelIcon)} size="sm" style={{ marginRight: "20px" }} />
        <Box className={classes.titleContainer}>
          <Title order={titleOrder}>{title}</Title>
          {subtitle &&
            <Title order={subtitleOrder} c={theme.colors.gray[5]} fw={400}>
              {subtitle}
            </Title>
          }
        </Box>
        {actionButtons.length > 0 &&
          <Box className={classes.actionButtonsContainer}>
            {actionButtons.map((actionButton: TPanelAction) =>
              <Button
                size="sm"
                variant="outline"
                aria-label={`${title}-${actionButton.label}-panel-button`}
              >
                <FontAwesomeIcon icon={iconTypeLookup(actionButton.iconType)} size="sm" style={{marginRight: "10px"}}/>
                {actionButton.label}
              </Button>
            )}
          </Box>
        }
        <Box className={classes.actionsContainer}>
          {actions.length > 0 && actions.map((action: TPanelAction) =>
            <ActionIcon
              onClick={action.callback}
              variant="subtle"
              aria-label={`${title}-${action.label}-panel-action`}
              disabled={disabled}
              c={theme.colors.dark[disabled ? 1 : 9]}
              className={classes.desktopActions}
            >
              <FontAwesomeIcon icon={iconTypeLookup(action.iconType)} size="sm" />
            </ActionIcon>
          )}
          <ActionIcon
            onClick={toggle}
            variant="subtle"
            aria-label={`${title}-panel-button`}
            disabled={disabled}
            c={theme.colors.dark[disabled ? 1 : 9]}
          >
            <FontAwesomeIcon icon={opened ? faChevronUp : faChevronDown} size="sm" />
          </ActionIcon>
          {actions.length > 0 &&
            <Box className={classes.mobileActions}>
              <Popover opened={popoverOpened} closeOnClickOutside position="bottom" withArrow shadow="md">
                <Popover.Target ref={setPopoverControl}>
                  <ActionIcon
                    onClick={togglePopover}
                    variant="subtle"
                    aria-label={`${title}-panel-popover-action`}
                    disabled={disabled}
                    c={theme.colors.dark[disabled ? 1 : 9]}
                  >
                    <FontAwesomeIcon icon={faEllipsisVertical} size="sm" />
                  </ActionIcon>
                </Popover.Target>
                <Popover.Dropdown ref={setPopoverDropdown} aria-label={`${title}-panel-popover-content`}>
                  <List spacing="xs">
                    {actions.map((action) =>
                      <ListItem
                        key={action.label}
                        onClick={() => handleActionClick(action.callback)}
                        className={classes.actionItem}
                        icon={
                          <FontAwesomeIcon
                            icon={iconTypeLookup(action.iconType)}
                            size="sm"
                            className={classes.actionItemIcon}
                          />
                        }
                      >
                        <Text size="md" c={theme.colors.gray[6]}>{action.label}</Text>
                      </ListItem>
                    )}
                  </List>
                </Popover.Dropdown>
              </Popover>
            </Box>
          }
        </Box>
      </Group>

      <Collapse in={opened} aria-label={`${title}-panel-content`}>
        <Divider mt={20} />
        <Box mt={10}>
          {children}
        </Box>
      </Collapse>
    </Card>
  )
}
