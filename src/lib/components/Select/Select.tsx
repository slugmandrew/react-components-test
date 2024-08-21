import React, { AriaAttributes, FC } from "react"
import { Select as MantineSelect } from "@mantine/core"
import classes from "./Select.module.css"
import { Icon } from "../Icon/Icon"
import { FormpipeLength, FormpipeSize } from "../../../global/types"

export type SelectProps = AriaAttributes & {
  size?: FormpipeSize
  data: string[]
  value: string | null
  onChange: (value: string | null) => void
  width?: FormpipeLength
  allowDeselect?: boolean
}

/**
 * Select is a basic dropdown that can be used for UI controls and data toggles.
 * It is not designed for use in forms, where there is a requirement for labels, error handing, etc.
 *
 * It can also accept aria-* props, which will be passed to the underlying MantineSelect component.
 *
 * @param size The size of the dropdown. Defaults to "md"
 * @param data The data to display in the dropdown
 * @param value The currently selected value
 * @param onChange The change handler
 * @param width The width of the dropdown
 */
export const Select: FC<SelectProps> = ({ size = "md", data, value, onChange, width, allowDeselect, ...rest }) => {
  return (
    <MantineSelect
      classNames={classes}
      // props set in stone
      rightSection={<Icon size={"md"} name={"angle-down"} />}
      // props set via props
      size={size}
      data={data}
      value={value}
      onChange={onChange}
      w={width}
      allowDeselect={allowDeselect}
      // aria props
      {...rest}
    />
  )
}
