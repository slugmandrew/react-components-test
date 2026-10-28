import { forwardRef, ReactNode } from "react"
import classes from "./BaseActionCard.module.css"
import { CommonCardProps, BaseCard } from "../BaseCard/BaseCard"

export type BaseActionCardProps = CommonCardProps & {
  topSection: ReactNode
  bottomSection?: ReactNode
}

/**
 * BaseActionCard is a base component for a **flexible** card that can be clicked to perform an action. It is designed for use within CardGrid.
 * It is built using BaseCard and used as the base for ActionCard and other similar components, and can also be used directly in projects
 * to provide common functionality and a consistent look and feel.
 *
 *
 * @param topSection - Main card content, typically a heading and decorative icon.
 * @param bottomSection - Optional supporting content in the footer beside secondary actions.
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
export const BaseActionCard = forwardRef<HTMLButtonElement, BaseActionCardProps>(({ topSection, bottomSection, ...rest }, ref) => {
  return (
    <BaseCard ref={ref} classes={classes} bottomSection={bottomSection} {...rest}>
      <div className={classes.topSection}>{topSection}</div>
    </BaseCard>
  )
})
