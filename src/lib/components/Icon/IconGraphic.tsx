import { FC } from "react"
import { FormpipeIcon } from "../../../global/types"
import { Icon, IconProps } from "./Icon"
import { IconStack } from "../IconStack/IconStack"

type IconGraphicProps = {
  icon: FormpipeIcon | IconProps[]
}

/**
 * Renders a single icon or stack without button or menu behavior.
 *
 * @param icon - Icon name or ordered layers rendered from back to front.
 */
export const IconGraphic: FC<IconGraphicProps> = ({ icon }) => {
  if (!Array.isArray(icon)) return <Icon name={icon} />

  return (
    <IconStack>
      {icon.map((layer, index) => (
        <Icon key={index} {...layer} />
      ))}
    </IconStack>
  )
}
