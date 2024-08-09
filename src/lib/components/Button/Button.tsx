import React from "react";
import { Button as MantineButton, ButtonProps as MantineButtonProps } from "@mantine/core";
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "global/types";
import { Icon } from "lib/components/Icon/Icon";
import classes from "./Button.module.css";

interface FormpipeButtonProps extends MantineButtonProps {
  type?: "button" | "reset" | "submit";
  className?: string;
  leftSection?: FormpipeIcon;
  rightSection?: FormpipeIcon;
  size?: FormpipeSize;
  color?: string;
  variant?: FormpipeVariant;
  children?: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

export const Button: React.FC<FormpipeButtonProps> = ({
  children,
  onClick,
  leftSection,
  rightSection,
  size = "lg",
  color = "secondary",
  variant = "filled",
  ...rest
}) => {
  return (
    <MantineButton
      data-variant={variant}
      classNames={classes}
      variant={variant}
      size={size}
      color={color}
      onClick={onClick}
      leftSection={leftSection && <Icon name={leftSection} size={size} aria-hidden="true" />}
      rightSection={rightSection && <Icon name={rightSection} size={size} aria-hidden="true" />}
      {...rest}
    >
      {children}
    </MantineButton>
  );
};












