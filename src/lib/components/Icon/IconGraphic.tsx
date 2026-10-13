import type { FormpipeIcon } from "../../../global/types"
import { Icon, type IconProps } from "./Icon"
import { IconStack } from "../IconStack/IconStack"

/** Renders a single icon or stack without button or menu behavior. */
export function IconGraphic({ icon }: { icon: FormpipeIcon | IconProps[] }) {
  if (!Array.isArray(icon)) return <Icon name={icon} />

  return (
    <IconStack>
      {icon.map((layer, index) => (
        <Icon key={index} {...layer} />
      ))}
    </IconStack>
  )
}
