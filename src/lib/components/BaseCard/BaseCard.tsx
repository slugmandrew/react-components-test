import React, { AriaAttributes, forwardRef, ReactNode, useId } from "react"
import { Box, BoxProps, Card, Group, Menu, Text, UnstyledButton } from "@mantine/core"
import baseClasses from "./BaseCard.module.css"
import cx from "clsx"
import { IconGraphic } from "../Icon/IconGraphic"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { FormpipeMenuItem } from "../../../global/types"
import { useIsMobile } from "../../hooks/useIsMobile"

type ClassMap = Record<string, string | undefined>

export function mergeClassMaps(...maps: ClassMap[]): ClassMap {
  const merged: ClassMap = {}
  for (const map of maps) {
    for (const key of Object.keys(map)) {
      merged[key] = cx(merged[key], map[key])
    }
  }
  return merged
}

export type CommonCardProps = {
  onClick?: () => void
  featured?: boolean
  disabled?: boolean
  modified?: boolean
  active?: boolean
  secondaryActions?: FormpipeMenuItem[]
}

export type BaseCardProps = CommonCardProps &
  BoxProps &
  AriaAttributes & {
    classes?: CSSModuleClasses
    children: ReactNode
    /** Place actions below the content or beside it at the inline end. */
    actionsPosition?: "bottom" | "end"
    /** Secondary content, below the main content when actionsPosition is end. */
    bottomSection?: ReactNode
  }

function SecondaryActions({ items }: { items: FormpipeMenuItem[] }) {
  const isMobile = useIsMobile()
  return (
    <Group
      className={baseClasses.actions}
      gap="xs"
      wrap="nowrap"
      role="group"
      aria-label="Card actions"
      data-card-actions=""
      data-mobile={isMobile || undefined}
      onClick={(event) => event.stopPropagation()}>
      {isMobile ? (
        <Menu shadow="md" position="bottom-end">
          <Menu.Target>
            <ActionIcon icon="ellipsis-vertical" aria-label="Secondary Actions" variant="subtle" size="md" />
          </Menu.Target>
          <Menu.Dropdown>
            {items.map((item, index) => (
              <Menu.Item key={index} miw={150} leftSection={<IconGraphic icon={item.icon} />} onClick={item.onClick} p="sm">
                <Text size="sm">{item.label}</Text>
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      ) : (
        items.map((item, index) => (
          <ActionIcon key={index} icon={item.icon} aria-label={item.label} tooltip={item.label} variant="subtle" size="md" onClick={item.onClick} />
        ))
      )}
    </Group>
  )
}

/**
 * Shared card foundation. The primary content is a native button when clickable;
 * secondary action buttons are siblings below or beside it, never nested buttons.
 * Desktop icons appear on hover or focus; mobile actions use a visible labeled menu.
 * The forwarded ref targets the primary button (null for non-clickable cards).
 */
export const BaseCard = forwardRef<HTMLButtonElement, BaseCardProps>(
  (
    {
      onClick,
      featured = false,
      disabled = false,
      modified = false,
      active = false,
      classes,
      children,
      bottomSection,
      secondaryActions,
      actionsPosition = "bottom",
      ...rest
    },
    ref,
  ) => {
    const clickable = !!onClick && !disabled
    const showActions = !disabled && !featured && !!secondaryActions?.length
    const contentId = useId()
    const footerId = useId()
    const actionsAtEnd = actionsPosition === "end"
    const hasFooter = !actionsAtEnd && (bottomSection != null || showActions)
    const secondaryContent = bottomSection != null && (
      <div id={footerId} className={baseClasses.footerContent}>
        {bottomSection}
      </div>
    )
    const content = (
      <>
        {children}
        {actionsAtEnd && secondaryContent}
      </>
    )

    return (
      <Card
        component="section"
        mod={{ clickable, modified, active, featured, disabled }}
        data-actions-position={actionsPosition}
        classNames={mergeClassMaps(baseClasses, classes || {})}
        onClick={!disabled ? onClick : undefined}
        {...rest}>
        {clickable ? (
          <UnstyledButton
            ref={ref}
            type="button"
            className={baseClasses.content}
            data-card-primary-action=""
            aria-label={rest["aria-label"]}
            aria-labelledby={
              rest["aria-labelledby"] ?? (rest["aria-label"] ? undefined : `${contentId}${!actionsAtEnd && bottomSection != null ? ` ${footerId}` : ""}`)
            }
            aria-describedby={rest["aria-describedby"]}>
            <Box id={contentId} className={baseClasses.body}>
              {content}
            </Box>
          </UnstyledButton>
        ) : (
          <Box className={baseClasses.content}>
            <Box className={baseClasses.body}>{content}</Box>
          </Box>
        )}
        {hasFooter && (
          <div className={baseClasses.footer}>
            {secondaryContent}
            {showActions && <SecondaryActions items={secondaryActions} />}
          </div>
        )}
        {actionsAtEnd && showActions && <SecondaryActions items={secondaryActions} />}
      </Card>
    )
  },
)
