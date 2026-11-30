import { FC } from "react"
import { FormpipeIcon, FormpipeIconSize, FormpipeSize } from "../../../global/types"
import { Icon, IconProps } from "./Icon"
import { IconStack } from "../IconStack/IconStack"

type IconGraphicProps = {
  icon: FormpipeIcon | IconProps[]
  size?: FormpipeIconSize
}

/**
 * Renders a single icon or stack without button or menu behavior.
 *
 * @param icon - Icon name or ordered layers rendered from back to front.
 */
export const IconGraphic: FC<IconGraphicProps> = ({ icon, size }) => {
  if (!Array.isArray(icon)) return <Icon name={icon} size={size} />

  return (
    <IconStack>
      {icon.map((layer, index) => (
        <Icon size={size} key={index} {...layer} />
      ))}
    </IconStack>
  )
}
