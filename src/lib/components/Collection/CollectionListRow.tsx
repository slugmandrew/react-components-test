import { Box, Group, Stack, Text, Tooltip, UnstyledButton } from "@mantine/core"
import { FC, ReactNode, useId } from "react"
import { ActionItemProps } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { SecondaryActions } from "../SecondaryActions/SecondaryActions"

export type CollectionListRowProps = ActionItemProps & {
  leading?: ReactNode
  metadata?: ReactNode
  "data-testid"?: string
}

/**
 * Minimal entity row with a native primary button and separate secondary actions.
 * Uses only structural spacing and text truncation; it does not inherit card appearance.
 * Desktop actions stay visible. Mobile actions use the shared menu.
 * @param text - Primary label and accessible name; also used in the default test identifier.
 * @param secondaryText - Optional secondary label; full text remains available as a title.
 * @param icon - Leading icon when no custom leading content is supplied.
 * @param tooltip - Tooltip for the default icon; custom leading content owns its tooltip.
 * @param leading - Optional replacement for the default icon.
 * @param metadata - Additional content below the labels. Keep this and leading content noninteractive when onClick is supplied.
 * @param onClick - Primary action. Omit for a display-only row; secondary actions remain available.
 * @param secondaryActions - Caller-authorized icon actions; hidden when disabled or featured.
 * @param disabled - Prevents all actions and marks the row disabled; defaults to false.
 * @param featured - Hides secondary actions and exposes data-featured; adds no decorative styling.
 * @param active - Exposes data-active for caller styling; adds no selection appearance.
 * @param modified - Exposes data-modified for caller styling; adds no modified appearance.
 * @param data-testid - Overrides the default CollectionRow identifier.
 */
export const CollectionListRow: FC<CollectionListRowProps> = ({
  text,
  secondaryText,
  icon,
  tooltip,
  leading,
  metadata,
  onClick,
  secondaryActions,
  disabled = false,
  featured = false,
  active = false,
  modified = false,
  "data-testid": testId,
}) => {
  const labelId = useId()
  const clickable = !!onClick && !disabled
  const content = (
    <Group component={"span"} wrap={"nowrap"} gap={"sm"} miw={0}>
      {(leading != null || icon) && (
        <Box component={"span"} flex={"0 0 auto"}>
          {leading ?? (
            <Tooltip label={tooltip} disabled={!tooltip}>
              <span>{icon && <Icon name={icon} />}</span>
            </Tooltip>
          )}
        </Box>
      )}
      <Stack component={"span"} gap={0} miw={0} flex={1}>
        <Text component={"span"} id={labelId} size={"sm"} truncate title={text}>
          {text}
        </Text>
        {secondaryText && (
          <Text component={"span"} size={"sm"} c={"dimmed"} truncate title={secondaryText}>
            {secondaryText}
          </Text>
        )}
        {metadata && (
          <Group component={"span"} gap={"xs"} miw={0}>
            {metadata}
          </Group>
        )}
      </Stack>
    </Group>
  )
  return (
    <Group
      component={"section"}
      wrap={"nowrap"}
      gap={"sm"}
      py={"xs"}
      miw={0}
      mod={{ clickable, disabled, featured, active, modified }}
      c={disabled ? "dimmed" : undefined}
      data-collection-row
      aria-labelledby={labelId}
      aria-disabled={disabled || undefined}
      data-testid={testId ?? `CollectionRow-${text}`}>
      {clickable ? (
        <UnstyledButton type={"button"} onClick={onClick} aria-labelledby={labelId} data-card-primary-action={""} flex={1} miw={0}>
          {content}
        </UnstyledButton>
      ) : (
        <Box flex={1} miw={0}>
          {content}
        </Box>
      )}
      {!disabled && !featured && !!secondaryActions?.length && <SecondaryActions items={secondaryActions} />}
    </Group>
  )
}
