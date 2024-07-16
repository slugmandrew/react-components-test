import React from "react"
import { Button as MantineButton, ButtonProps as MantineButtonProps } from "@mantine/core"

type FormpipeButtonProps = Pick<MantineButtonProps, "size" | "variant" | "color" | "children" | "disabled" | "leftSection"> & {
  onClick?: () => void
}

export const Button: React.FC<FormpipeButtonProps> = ({ children, ...props }) => {
  return <MantineButton {...props}>{children}</MantineButton>
}
