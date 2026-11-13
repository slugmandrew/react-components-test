import { FC, ReactNode } from "react"
import { Box, Group, Indicator, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ListItem.module.css"
import { Icon } from "../Icon/Icon"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"
import { BaseItem } from "components/BaseItem/BaseItem"
import { ActionItemProps, FormpipeIcon } from "../../../global/types"

export type ListItemProps = ActionItemProps & {
  simpleDetails?: ReactNode
  isDeactivated?: boolean
  type?: "card" | "item"
}

/**
 *  ListCard component extends BaseCard to display primary text, an optional icon, and secondary text.
 *  It fills its container, with the primary icon at the top right and secondary actions at the bottom right.
 *  The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 *
 * @param text - Primary heading and accessible card label.
 * @param icon - Optional decorative icon displayed at the top right.
 * @param tooltip - Tooltip for the decorative icon; only applies when icon is provided.
 * @param details - Optional details section, which can display any type of content.
 * @param density - Regular by default. Compact reduces row padding and hides secondary text; primary text and actions remain available.
 * @param rest
 */
export const ListItem: FC<ListItemProps> = ({
  type = "item",
  itemText,
  icon,
  accentColor,
  tooltip,
  modified,
  simpleDetails,
  secondaryActions,
  density = "regular",
  isDeactivated = false,
  ...rest
}) => (
  <BaseItem type={type} data-density={density} accentColor={accentColor} {...rest}>
    <Box className={classes.internalWrapper} mod={{ density }}>
      <Group wrap={"nowrap"} pr={"md"}>
        {typeof icon === "string" ? (
          <Box className={classes.iconWrapper} mod={{ density }}>
            <Icon name={icon} size={density === "regular" ? "lg" : "md"} />
          </Box>
        ) : (
          icon
        )}
        <Group wrap={"nowrap"}>
          {modified && <Indicator />}
          <Title order={4} className={classes.title}>
            {itemText}
          </Title>
          {isDeactivated && (
            <Tooltip label={tooltip} disabled={!tooltip}>
              <Icon name={isDeactivated ? "ban" : "arrow-right"} size={"md"} />
            </Tooltip>
          )}
        </Group>
      </Group>
      <div className={classes.simpleDetails}>{simpleDetails}</div>
      {secondaryActions && <SecondaryActions className={classes.secondaryActions} items={secondaryActions} />}
    </Box>
  </BaseItem>
)
