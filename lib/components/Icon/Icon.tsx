import React, { FC, HTMLAttributes } from "react"
import { FontAwesomeIcon, FontAwesomeIconProps } from "@fortawesome/react-fontawesome"
import {
  faArrowDown,
  faArrowUp,
  faCheck,
  faChevronLeft,
  faChevronRight,
  faExpand,
  faFileExport,
  faFileInvoice,
  faMinusCircle,
  faPlus,
  faPlusCircle,
  faQuestion,
  faRedo,
  faSignInAlt,
  faTable,
  faThumbsDown,
  faThumbsUp,
  faTimes,
  faTrash,
  IconDefinition,
} from "@fortawesome/pro-solid-svg-icons"
import { colorLookup, ColorName, IconType, iconTypeLookup } from "../../global/Constants"
import { SizeProp, Transform } from "@fortawesome/fontawesome-svg-core"

// this is an intersection type, so it can accept regular HTML props
type IconProps = Omit<FontAwesomeIconProps, "icon"> & {
  /**
   * The DM-specific name of the icon to be shown.
   */
  type: IconType
  /**
   * The DM-specific name of the desired color. Defaults to 'black'.
   */
  color?: ColorName
  /**
   * The size of the icon. Defaults to '3x'.
   */
  size?: SizeProp
  transform?: Transform
} & HTMLAttributes<SVGElement> // need to add this after our definitions or color gets overwritten

/**
 * For certain icons, we can infer the color.
 *
 * This is a bit shady, but you get the idea for now - confirm buttons should always be green,
 * so no need to ask the user to specify that every time.
 */
const colorDefault = (icon: IconDefinition): ColorName => {
  switch (icon) {
    case faPlus:
      return ColorName.Red
    case faCheck:
      return ColorName.Green
    case faRedo:
      return ColorName.LightBlue
    case faTimes:
      return ColorName.Red
    case faChevronLeft:
      return ColorName.Gray
    case faChevronRight:
      return ColorName.Gray
    case faQuestion:
      return ColorName.Orange
    case faPlusCircle:
      return ColorName.Grape
    case faMinusCircle:
      return ColorName.Grape
    case faSignInAlt:
      return ColorName.Grape
    case faArrowUp:
      return ColorName.DarkGray
    case faArrowDown:
      return ColorName.DarkGray
    case faThumbsUp:
      return ColorName.Green
    case faThumbsDown:
      return ColorName.Red
    case faFileInvoice:
      return ColorName.BabyBlue
    case faTable:
      return ColorName.Pink
    case faExpand:
      return ColorName.DarkGray
    case faFileExport:
      return ColorName.DarkBlue
    case faTrash:
      return ColorName.Magenta

    default:
      return ColorName.Black
  }
}

/**
 * Represents a DM Icon. Icons have names based on what they mean in DM, to enforce consistency and facilitate refactoring.
 */
export const Icon: FC<IconProps> = ({ type, color, size, ...rest }) => {
  const icon: IconDefinition = iconTypeLookup(type)

  // if there was a colour specified, use it, otherwise get the default color for the icon type
  const selectedColor: ColorName = color ? color : colorDefault(icon)

  return <FontAwesomeIcon {...rest} icon={icon} color={colorLookup(selectedColor)} size={size} />
}
