import { FC, ReactNode } from "react"
import { Box, Group, Indicator, Stack, Text, Title } from "@mantine/core"
import classes from "./ListItem.module.css"
import { Icon } from "../Icon/Icon"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"
import { BaseItem } from "components/BaseItem/BaseItem"
import { ActionItemProps } from "../../../global/types"

export type ListItemProps = ActionItemProps & {
  simpleDetails?: ReactNode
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
  itemText,
  icon,
  accentColor,
  tooltip,
  modified,
  simpleDetails,
  secondaryActions,
  density = "regular",
  ...rest
}) => (
  <BaseItem type={"item"} data-density={density} accentColor={accentColor} {...rest}>
    <Box className={classes.internalWrapper} mod={{ density }}>
      <Group>
        <Box className={classes.iconWrapper} mod={{ density }}>
          <Icon name={icon} size={density === "regular" ? "lg" : "md"} />
        </Box>
        {modified && <Indicator />}
        <Title order={4} className={classes.title}>
          {itemText}
        </Title>
      </Group>
      {simpleDetails}
      {secondaryActions && <SecondaryActions className={classes.secondaryActions} items={secondaryActions} />}
    </Box>
  </BaseItem>
)
