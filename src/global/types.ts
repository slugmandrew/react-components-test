import { icons } from "./icons"
import { Dispatch, ReactElement, ReactNode, SetStateAction } from "react"
import { IconProps } from "../lib/components/Icon/Icon"
import { BaseItemProps } from "components/BaseItem/BaseItem"
import { CollectionDensity } from "../lib/utils/collection"

/**
 * General-purpose types that serve as a custom API for all Lasernet components.
 *
 * The idea is to abstract away Mantine as a dependency,
 * so that we can swap it out for another library in the future.
 *
 * This also has the additional benefit of allowing us to further limit the behaviour of our components,
 * as these types tend to be a subset of the Mantine types.
 */

/**
 * FormpipeSpacing is a simple representation of the size of a spacing value.
 * These include padding, margin, gap, etc.
 * Note the addition of "xxl" which is not a default Mantine value.
 */
export type FormpipeSpacing = "xs" | "sm" | "md" | "lg" | "xl" | "xxl"

export type FormpipeSize = "xs" | "sm" | "md" | "lg" | "xl"

export type FormpipeIconSize = FormpipeSize | "2xs" | "2xl"

// I don't think we'll need this, as we're setting the radius globally. Still, here for completeness for now.
export type FormpipeRadius = FormpipeSize

/**
 * FormpipeLength is a simple representation of a length in rem units.
 * Possible values: 0.2rem, 1rem, 2rem, etc.
 */
export type FormpipeRem = `${number}rem`

/**
 * FormpipePercentage is a simple representation of a percentage.
 * Possible values: 0.1%, 50%, 100%, etc.
 */
export type FormpipePercentage = `${number}%`

/**
 * FormpipePixel is a simple representation of a length in pixel units. Possible values: 1px, 20px, 300px, etc.
 */
export type FormpipePixel = `${number}px`

/**
 * FormpipeLength is a simple representation of a length in rem units or a percentage,
 * or just a plain number, which will be interpreted as a pixel size.
 */
export type FormpipeLength = FormpipeRem | FormpipePercentage | FormpipePixel | number

/**
 * FormpipeColor is a simple representation of a color. This excludes any default Mantine colors,
 * and does not allow hex codes, etc.
 */

export type FormpipeColor = "petroleum" | "blue" | "teal" | "green" | "yellow" | "orange" | "red" | "pink" | "gray" | "dark" | "brown"

/**
 * FormpipeVariant is a simple representation of a variant.
 */
export type FormpipeVariant = "filled" | "outline" | "subtle"

/**
 * IconTransform mirrors FontAwesome's `Transform` type as a local, FA-free definition.
 *
 * We expose this (rather than importing FontAwesome's type) so the generated declarations don't
 * reference `@fortawesome/*`, meaning consumers never need the FontAwesome packages or registry.
 */
export type IconTransform = {
  size?: number
  x?: number
  y?: number
  rotate?: number
  flipX?: boolean
  flipY?: boolean
}

/**
 * FormpipeIcon is a simple representation of an icon's name, which is used to look up the actual icon component with font awesome.
 */
export type FormpipeIcon = keyof typeof icons

/**
 * FormpipeNotificationVariant is a simple representation of a notification category.
 * The category passed in determines the variant of the notification, which sets the colour and icon.
 */
export type FormpipeNotificationVariant = "info" | "error" | "success"

/**
 * FormpipeInputVariant is a simple representation of an input variant. This adds a new "outline" variant.
 */
export type FormpipeInputVariant = "default" | "outline" | "filled" | "unstyled"

/**
 * FormpipeNotification is a simple representation of a notification.
 */
export type FormpipeNotification = {
  id: string
  title?: string
  message: string | string[]
  variant: FormpipeNotificationVariant
  loading?: boolean
  progress?: number
  timestamp: number
}

/**
 * FormpipeSidebarItem represents a sidebar link, or a pathless submenu disclosure when subItems are provided.
 */
export type FormpipeSidebarItem = {
  icon?: FormpipeIcon
  label: string
  path?: string
  subItems?: FormpipeSidebarItem[]
}

/**
 * SideDrawerSection represents a header or footer in a side drawer.
 */
export type SideDrawerSection = {
  content: ReactNode
  subtle?: boolean
}

/**
 * SideDrawerLocation allows drawers in different regions to be managed separately.
 */
export type SideDrawerLocation = "top" | "left" | "right"

export type CommonCardProps = {
  tooltip?: string
  onClick?: () => void
  secondaryActions?: FormpipeMenuItem[]
  disabled?: boolean
  featured?: boolean
  active?: boolean
}

/**
 * Shared content, actions and state flags for action cards and collection rows.
 * Each component owns its layout and the visual treatment of these states.
 */
export type ActionItemProps = CommonCardProps & {
  modified?: boolean
  "aria-describedby"?: string
  itemText: string
  icon: FormpipeIcon | ReactElement
  accentColor?: FormpipeColor
  density?: CollectionDensity
}

/**
 * FormpipeMenuItem represents an item in a menu, with an icon, label, and onClick action.
 */
export type FormpipeMenuItem = {
  /** Required artwork for an inline action or menu item; supports stacked layers. */
  icon: FormpipeIcon | IconProps[]
  label: string
  onClick: () => void
  color?: FormpipeColor
}

export type StateSetter<T> = Dispatch<SetStateAction<T>>
export type OptionalStateSetter<T> = Dispatch<SetStateAction<T | undefined>>
