import { FC } from "react"
import { Box, Group, Stack, Text, Title } from "@mantine/core"
import classes from "./ListItem.module.css"
import { Icon } from "../Icon/Icon"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"
import { BaseItem } from "components/BaseItem/BaseItem"
import { ActionItemProps } from "../../../global/types"

export type ListItemProps = ActionItemProps

/**
 *  ListCard component extends BaseCard to display primary text, an optional icon, and secondary text.
 *  It fills its container, with the primary icon at the top right and secondary actions at the bottom right.
 *  The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 *
 * @param text - Primary heading and accessible card label.
 * @param icon - Optional decorative icon displayed at the top right.
 * @param tooltip - Tooltip for the decorative icon; only applies when icon is provided.
 * @param secondaryText - Optional supporting text shown beside the secondary actions.
 * @param compact - Optional boolean to render the card in a compact format.
 * @param rest
 */
export const ListItem: FC<ListItemProps> = ({ itemText, icon, tooltip, secondaryText, secondaryActions, ...rest }) => (
  <BaseItem type={"item"} {...rest}>
    <Box className={classes.internalWrapper}>
      <Group wrap={"nowrap"} justify="space-between">
        <Group>
          <Icon size={"lg"} name={icon} />
          <Stack gap={0} align={"flex-start"}>
            <Title order={5} className={classes.title}>
              {itemText}
            </Title>
            {secondaryText ? (
              <Text size="sm" className={classes.secondaryText} data-testid={`ActionCard-${itemText}-Secondary-Section`}>
                {secondaryText}
              </Text>
            ) : undefined}
          </Stack>
        </Group>
        {secondaryActions && <SecondaryActions className={classes.secondaryActions} items={secondaryActions} />}
      </Group>
    </Box>
  </BaseItem>
)
