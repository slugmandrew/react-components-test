import { forwardRef, ReactNode } from "react"
import classes from "./BaseActionCard.module.css"
import { BaseItem } from "components/BaseItem/BaseItem"
import { Group, Stack } from "@mantine/core"
import { CommonCardProps, FormpipeColor } from "../../../global/types"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"
import { CollectionDensity } from "../../utils/collection"

export type BaseActionCardProps = CommonCardProps & {
  topSection: ReactNode
  bottomSection?: ReactNode
  density?: CollectionDensity
  accentColor?: FormpipeColor
}

/**
 * BaseActionCard is a base component for a **flexible** card that can be clicked to perform an action. It is designed for use within CardGrid.
 * It is built using BaseCard and used as the base for ActionCard and other similar components, and can also be used directly in projects
 * to provide common functionality and a consistent look and feel.
 *
 *
 * @param topSection - Main card content, typically a heading and decorative icon.
 * @param bottomSection - Optional supporting content in the footer beside secondary actions.
 * @param density - Regular by default. Compact reduces minimum height and padding while allowing content and actions to fit.
 *
 * @example
 * <BaseActionCard
 *   topSection={<Title order={3}>Card Title</Title>}
 *   bottomSection={<Text>Card Description</Text>}
 *   onClick={() => console.log("Card clicked")}
 * />
 *
 * @see BaseCard
 * @see ActionCard
 * @see StatCard
 * @see CardGrid
 */
export const BaseActionCard = forwardRef<HTMLButtonElement, BaseActionCardProps>(
  ({ topSection, bottomSection, secondaryActions, density = "regular", ...rest }, ref) => {
    return (
      <BaseItem type={"card"} ref={ref} classes={classes} data-density={density} data-type={"card"} {...rest}>
        <Stack className={classes.wrapper} gap={"xs"}>
          <div className={classes.topSection}>{topSection}</div>
          {density === "regular" ? (
            <>
              <div className={classes.bottomSection} data-card-secondary-section={""}>
                {bottomSection}
              </div>
              {secondaryActions && <SecondaryActions className={classes.secondaryActions} items={secondaryActions} />}
            </>
          ) : (
            <Group mt={"xs"} align="flex-end">
              <div className={classes.bottomSection} data-card-secondary-section={""}>
                {bottomSection}
              </div>
              {secondaryActions && <SecondaryActions className={classes.secondaryActions} items={secondaryActions} />}
            </Group>
          )}
        </Stack>
      </BaseItem>
    )
  },
)
