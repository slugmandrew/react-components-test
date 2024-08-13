import React, { FC, ReactNode } from "react"
import { Button as MantineButton, Stack } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import classes from "./Button.module.css"

export type ButtonProps = {
  leftIcon?: FormpipeIcon
  rightIcon?: FormpipeIcon
  size?: FormpipeSize
  variant?: FormpipeVariant
  children?: ReactNode
  onClick?: () => void
  disabled?: boolean
}

export const Button: FC<ButtonProps> = ({ children, onClick, leftIcon, rightIcon, size = "lg", variant = "filled", disabled }) => (
  <MantineButton
    classNames={classes}
    variant={variant}
    size={size}
    onClick={onClick}
    disabled={disabled}
    leftSection={leftIcon && <Icon name={leftIcon} />}
    rightSection={rightIcon && <Icon name={rightIcon} />}>
    {children}
  </MantineButton>
)
