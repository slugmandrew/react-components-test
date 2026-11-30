import { FC, ReactNode, useId } from "react"
import { Box, Group, Indicator, Stack, Text, Title, Tooltip, useMantineTheme } from "@mantine/core"
import classes from "./ActionCard.module.css"
import { ActionItemProps, FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { BaseActionCard } from "../BaseActionCard/BaseActionCard"
import { kebabCase } from "../../../utils/strings"

export type ActionCardProps = ActionItemProps & {
  summary?: ReactNode
  details?: ReactNode
  isDeactivated?: boolean
  subtext?: string
  cornerIcon?: FormpipeIcon
}

/**
 * ActionCard component with a primary action and list of secondary actions.
 * The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 * Secondary actions share the bottom row with the secondary text; mobile uses a menu.
 * @param modified - Shows the unsaved-changes dot beside the title.
 *
 * @param text - Primary heading and accessible card label.
 * @param icon - Optional decorative icon displayed at the top right.
 * @param tooltip - Tooltip for the decorative icon; only applies when icon is provided.
 * @param subtext - Optional supporting text shown beside the secondary actions in regular density.
 * @param density - Regular by default. Compact hides supporting text and reduces card height and padding; actions remain available.
 */
export const ActionCard: FC<ActionCardProps> = ({
  itemText,
  subtext,
  icon,
  cornerIcon,
  accentColor,
  tooltip,
  summary,
  details,
  modified,
  "aria-describedby": describedBy,
  density = "regular",
  isDeactivated = false,
  ...rest
}) => {
  const autoId = useId()
  const modifiedId = `modified-${autoId}`
  const labelId = `action-label-${kebabCase(itemText)}-${autoId}`

  return (
    <BaseActionCard
      accentColor={accentColor}
      data-modified={modified || undefined}
      aria-describedby={modified ? [describedBy, modifiedId].filter(Boolean).join(" ") : describedBy}
      density={density}
      data-testid={`ActionCard-${itemText}`}
      aria-labelledby={labelId}
      {...rest}
      topSection={
        <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
          <Group justify={"space-between"} align={"center"} wrap={"nowrap"}>
            {typeof icon === "string" ? (
              <Box className={classes.iconWrapper} mod={{ density }}>
                <Icon name={icon} size={density === "regular" ? "lg" : "md"} />
              </Box>
            ) : (
              icon
            )}
            {modified && (
              <Indicator size={8} color={"green"} position={"middle-center"}>
                <span hidden id={modifiedId}>
                  Unsaved changes
                </span>
              </Indicator>
            )}
            <Stack gap={0}>
              <Title order={3} component={"p"} className={classes.title} id={labelId} mod={{ density }} data-card-title={""}>
                {itemText}
              </Title>
              {subtext && (
                <Text fz={"sm"} c={"dimmed"} lineClamp={1}>
                  {subtext}
                </Text>
              )}
            </Stack>
          </Group>
          <Tooltip label={tooltip} disabled={!tooltip}>
            <Icon name={isDeactivated ? "ban" : cornerIcon ? cornerIcon : "arrow-right"} size={"md"} />
          </Tooltip>
        </Group>
      }
      bottomSection={density === "regular" ? details : summary}
    />
  )
}
