import { FC, ReactNode, useId } from "react"
import { Box, Group, Indicator, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ListItem.module.css"
import { Icon } from "../Icon/Icon"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"
import { BaseItem } from "components/BaseItem/BaseItem"
import { ActionItemProps } from "../../../global/types"

export type ListItemProps = ActionItemProps & {
  summary?: ReactNode
  isDeactivated?: boolean
  type?: "card" | "item"
  subtext?: string
}

/**
 * Displays a collection row or card with a primary label, optional summary and secondary actions.
 *
 * @param type - Presentation style. Defaults to item.
 * @param itemText - Primary label used to identify the item.
 * @param subtext - Optional supporting text, hidden at compact density.
 * @param icon - Artwork displayed next to the label.
 * @param accentColor - Colour used for the item surface.
 * @param tooltip - Tooltip for the deactivated status icon.
 * @param modified - Shows an indicator for unsaved changes.
 * @param summary - Optional content displayed beside the label.
 * @param secondaryActions - Actions displayed separately from the label and summary.
 * @param density - Controls row spacing and supporting text. Defaults to regular.
 * @param isDeactivated - Shows the deactivated status icon.
 * @param rest - Remaining item props forwarded to the base surface.
 */
export const ListItem: FC<ListItemProps> = ({
  type = "item",
  itemText,
  subtext,
  icon,
  accentColor,
  tooltip,
  modified,
  "aria-describedby": describedBy,
  summary,
  secondaryActions,
  density = "regular",
  isDeactivated = false,
  ...rest
}) => {
  const modifiedId = useId()
  return (
    <BaseItem
      type={type}
      classes={classes}
      data-density={density}
      accentColor={accentColor}
      data-modified={modified || undefined}
      aria-describedby={modified ? [describedBy, modifiedId].filter(Boolean).join(" ") : describedBy}
      actions={secondaryActions?.length ? <SecondaryActions className={classes.secondaryActions} items={secondaryActions} /> : undefined}
      {...rest}
      data-list-item={""}>
      <Box className={classes.internalWrapper} mod={{ density, type }}>
        <Group wrap={"nowrap"} pr={"md"}>
          {typeof icon === "string" ? (
            <Box className={classes.iconWrapper} mod={{ density }}>
              <Icon name={icon} size={density === "regular" ? "lg" : "md"} />
            </Box>
          ) : (
            icon
          )}
          <Group wrap={"nowrap"}>
            {modified && (
              <Indicator size={8} color={"green"} position={"middle-center"}>
                <span hidden id={modifiedId}>
                  Unsaved changes
                </span>
              </Indicator>
            )}
            <Stack gap={0}>
              <Title order={4} component={"span"} className={classes.title} data-list-item-title={""}>
                {itemText}
              </Title>
              {subtext && (
                <Text fz={"sm"} c={"dimmed"} lineClamp={1}>
                  {subtext}
                </Text>
              )}
            </Stack>
            {isDeactivated && (
              <Tooltip label={tooltip} disabled={!tooltip}>
                <Icon name={isDeactivated ? "ban" : "arrow-right"} size={"md"} />
              </Tooltip>
            )}
          </Group>
        </Group>
        <div className={classes.summary}>{summary}</div>
      </Box>
    </BaseItem>
  )
}
