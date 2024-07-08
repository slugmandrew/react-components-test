'use client'

import { FC, useState, PropsWithChildren, ChangeEvent, useEffect } from "react"
import {
  Box,
  Group,
  Title,
  Text,
  Collapse,
  ActionIcon,
  Popover,
  List,
  ListItem,
  Card,
  useMantineTheme,
  Divider,
  Checkbox
} from "@mantine/core"
import { useDisclosure, useClickOutside } from "@mantine/hooks"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faEllipsisVertical, faChevronDown, faChevronUp } from "@fortawesome/pro-solid-svg-icons"
import { Button } from '../Button/Button'
import classes from "./ExpandablePanel.module.css"
import { IconType, iconTypeLookup } from "../../global/Constants"

/** Formpipe width type - to be replaced with API version when available */
type FormpipeWidth = `auto` | `${number}%` | `${number}rem` | `${number}px` | number

/**
 * Panel action callback type
 */
type PanelAction = {
  label: string
  iconType: IconType
  callback: () => void
}

/**
 * Expandable Panel Props type
 */
type ExpandablePanelProps = {
  title: string
  subtitle?: string
  isOpen?: boolean
  panelIcon?: IconType
  actions?: PanelAction[]
  actionButtons?: PanelAction[]
  disabled?: boolean
  width?: FormpipeWidth
  collapseOnClickAway?: boolean
  showCheckbox?: boolean
  isChecked?: boolean
  onCheckboxChange?: (value: boolean) => void
} & PropsWithChildren

/**
 * Expandable Panel
 *
 * @param title - panel title
 * @param subtitle - panel subtitle
 * @param isOpen - allows parent to set panel open state
 * @param panelIcon - panel main icon to be displayed next to title
 * @param actions - panel action callbacks to be displayed in panel popover menu
 * @param actionButtons - buttons displayed on left hand side of panel next to title
 * @param disabled - panel expansion disabled
 * @param width - desired width of panel, either number or string (i.e. "200px")
 * @param collapseOnClickAway - panel will collapse when user clicks off
 * @param showCheckbox - display panel checkbox
 * @param isChecked - current value of checkbox
 * @param onCheckboxChange - panel checkbox change callback handler
 * @param children - child node(s)
 */
export const ExpandablePanel: FC<ExpandablePanelProps> = ({
  title,
  subtitle,
  isOpen = false,
  panelIcon,
  actions = [],
  actionButtons= [],
  disabled = false,
  width= "auto",
  collapseOnClickAway = false,
  showCheckbox = false,
  isChecked = false,
  onCheckboxChange,
  children
}) => {
  const theme = useMantineTheme()
  const [opened, { open, close, toggle }] = useDisclosure(isOpen)
  const [popoverOpened, { close: closePopover, toggle: togglePopover }] = useDisclosure(false)
  const [popoverControl, setPopoverControl] = useState<HTMLElement | null>(null)
  const [popoverDropdown, setPopoverDropdown] = useState<HTMLElement | null>(null)
  const ref = useClickOutside(() => collapseOnClickAway ? close() : null )
  useClickOutside(() => closePopover(), null, [popoverControl, popoverDropdown] )

  /** Handle updating of isOpen state from external source */
  useEffect(() => isOpen ? open() : close(), [isOpen])

  /**
   * Handle registered action clicks
   * @param callback - registered callback handler of clicked action
   */
  const handleActionClick = (callback: () => void) => {
    callback && callback()
    closePopover()
  }

  /**
   * Handle panel selection change event
   * @param event checkbox change event
   */
  const handleSelectChange = (event: ChangeEvent<HTMLInputElement> ) => {
    onCheckboxChange && onCheckboxChange(event.target.checked)
  }

  return (
    <Card ref={ref} w={width} shadow="md">
      <Group justify="left" wrap="nowrap">
        {showCheckbox && <Checkbox checked={isChecked} onChange={handleSelectChange} size="14px" mt={-2} />}
        {panelIcon &&
          <Box className={classes.panelIconContainer}>
            <FontAwesomeIcon icon={iconTypeLookup(panelIcon)} size="sm" />
          </Box>
        }
        <Box className={classes.titleContainer}>
          <Title order={5}>{title}</Title>
          {subtitle &&
            <Title order={6} c={theme.colors.gray[5]} fw={400}>
              {subtitle}
            </Title>
          }
        </Box>
        {actionButtons.length > 0 &&
          <Box className={classes.actionButtonsContainer}>
            {actionButtons.map((actionButton: PanelAction) =>
              <Button
                size="sm"
                variant="outline"
                color="secondary"
                aria-label={`${title}-${actionButton.label}-panel-button`}
              >
                <FontAwesomeIcon icon={iconTypeLookup(actionButton.iconType)} size="sm" style={{marginRight: "10px"}}/>
                {actionButton.label}
              </Button>
            )}
          </Box>
        }
        <Box className={classes.actionsContainer}>
          {actions.length > 0 && actions.map((action: PanelAction) =>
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
