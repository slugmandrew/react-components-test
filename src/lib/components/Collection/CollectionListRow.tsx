import { ActionCardProps } from "../ActionCard/ActionCard"
import { BaseCard } from "../BaseCard/BaseCard"
import { Icon } from "../Icon/Icon"
import { Text, Tooltip } from "@mantine/core"
import { FC, ReactNode, useId } from "react"
import classes from "./CollectionListRow.module.css"

export type CollectionListRowProps = ActionCardProps & {
  leading?: ReactNode
  metadata?: ReactNode
  "data-testid"?: string
}

/**
 * Shared plain entity row. Pages own its content, actions and permissions.
 * The primary action is labelled by the row text; secondary actions remain separate interactive targets.
 * @param - ActionCard-compatible content and callbacks forwarded to BaseCard, with actions at the end.
 * @param text - Primary label and accessible name; also used in the default test identifier.
 * @param secondaryText - Optional secondary label, truncated with its full value available as a title.
 * @param icon - Leading icon when no custom leading content is supplied.
 * @param tooltip - Tooltip for the default icon; custom leading content owns its own tooltip.
 * @param leading - Optional replacement for the default icon.
 * @param metadata - Optional trailing metadata displayed alongside the text.
 * @param data-testid - Overrides the default CollectionRow identifier.
 */
export const CollectionListRow: FC<CollectionListRowProps> = ({ text, secondaryText, icon, tooltip, leading, metadata, "data-testid": testId, ...props }) => {
  const labelId = useId()
  return (
    <BaseCard
      {...props}
      actionsPosition="end"
      classes={{ root: classes.root }}
      data-collection-row
      aria-labelledby={labelId}
      data-testid={testId ?? `CollectionRow-${text}`}>
      <span className={classes.main}>
        {leading ??
          (icon && (
            <Tooltip label={tooltip} disabled={!tooltip}>
              <span className={classes.icon}>
                <Icon name={icon} />
              </span>
            </Tooltip>
          ))}
        <span className={classes.content} data-has-metadata={metadata ? true : undefined}>
          <Text component="span" id={labelId} size="sm" fw={500} truncate title={text}>
            {text}
          </Text>
          {(secondaryText || metadata) && (
            <Text component="span" size="sm" c="dimmed" truncate title={secondaryText}>
              {secondaryText}
            </Text>
          )}
          {metadata && <span className={classes.metadata}>{metadata}</span>}
        </span>
      </span>
    </BaseCard>
  )
}
