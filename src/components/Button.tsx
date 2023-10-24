import React, { FC, forwardRef, HTMLAttributes } from "react"
import { styled } from "styled-components"
import Tippy from "@tippyjs/react"
import Color from "color"

/**
 * General memoize function that can be used to cache return values
 */
const memoize = (fun: (n: string) => string) => {
  const cache = new Map<string, string>()
  return function (n: string) {
    const maybeCached = cache.get(n)
    if (maybeCached !== undefined) {
      return maybeCached
    } else {
      const result = fun(n)
      cache.set(n, result)
      return result
    }
  }
}

/**
 * Takes a colour and generates a lighter colour.
 *
 * The colour is initially lightened, and optionally has its opacity changed if it is still not light enough
 *
 * @param color a string value representing a css colour
 */
const getLightVariant: (color: string) => string = (color: string) => {
  // get the colour
  const hslValue = Color(color)
  // make it lighter
  const lighter = hslValue.lighten(0.2)

  // Now we perform some checks on the luminosity (brightness)...

  // For very light colours, this will already turn them white, in which case slightly darken and return
  if (lighter.luminosity() === 1) {
    return lighter.darken(0.03).toString()
  }

  // Otherwise, if the lighter colour is still too dark, add some transparency
  if (lighter.luminosity() < 0.8) {
    const trans = lighter.alpha(0.2)
    return trans.toString()
  } else {
    return lighter.toString()
  }
}

const getDarkVariant: (color: string) => string = (color: string) => {
  return Color(color).darken(0.2).toString()
}

// call these memoized functions instead of the ones above!
export const colorLightVariant = memoize(getLightVariant)
export const colorDarkVariant = memoize(getDarkVariant)

export interface ButtonProps extends HTMLAttributes<HTMLButtonElement> {
  /**
   * The primary color to apply to this button.
   */
  color: string
  /**
   * The size of the button. Defaults to 'medium'.
   */
  size?: "small" | "medium" | "large"
  /**
   * Whether the button should float to the left or right. Defaults to 'left'.
   */
  float?: "left" | "right" | "none"
  /**
   * Whether the button should span the width of the parent element.
   */
  block?: boolean
  /**
   * Whether the button should have a border.
   */
  border?: boolean
  /**
   * Whether the button text should be bold.
   */
  bold?: boolean
  /**
   * Whether the button text should be italic.
   */
  italic?: boolean
  /**
   * Whether the button should be disabled.
   */
  disabled?: boolean
  /**
   * Whether the button should be transparent.
   */
  transparent?: boolean
  /**
   * Overrides the icon hover color.
   */
  $iconHoverColor?: string
  /**
   * Overrides the background hover color.
   */
  backgroundHoverColor?: string
  /**
   * Overrides the button width.
   */
  width?: string
  /**
   * Adds a tooltip around the button
   */
  tooltip?: string
}

const Wrapper = styled.button<ButtonProps>`
  font-family: Segoe UI, Arial, Helvetica, sans-serif;
  padding: 0 10px;
  border: 0;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: inherit;

  // size and position
  height: ${(props) => (props.size === "large" ? "36px" : props.size === "small" ? "22px" : "30px")};
  float: ${(props) => props.float};

  // add a 10px margin to the right of every child except the last
  *:not(:last-child) {
    margin-right: 10px;
  }

  // lighter variant for the background hover, unless it has been overridden
  &:hover {
    background-color: ${(props) => (props.backgroundHoverColor ? props.backgroundHoverColor : colorLightVariant(props.color))};
  }

  // prevent browsers showing that ugly black border all the time
  &:focus {
    outline: 0;
  }

  // set icon to correct color and size
  svg {
    color: ${(props) => props.color};
    ${(props) => props.size === "small" && "font-size: 12px"};
    ${(props) => props.size === "medium" && "font-size: 16px"};
    ${(props) => props.size === "large" && "font-size: 20px"};
  }

  // darker variant for the icon hover, unless it has been overridden (useful to make those gray buttons pop!)
  &:hover svg {
    color: ${(props) => (props.$iconHoverColor ? props.$iconHoverColor : colorDarkVariant(props.color))};
  }

  // various booleans apply optional styles
  width: ${(props) => (props.block ? "100%" : props.width ? props.width : "auto")};
  border: ${(props) => (props.border ? "1px solid #ccc" : 0)};
  background: ${(props) => (props.transparent ? "transparent" : "white")};
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};

  // button content
  font-size: ${(props) => (props.size === "large" ? "14px" : props.size === "small" ? "9px" : "12px")};
  font-weight: ${(props) => (props.bold ? "bold" : "normal")};
  font-style: ${(props) => (props.italic ? "italic" : "normal")};
`

/**
 * Primary button component for DM. Requires a color and some children, which can include icons.
 */
export const Button: FC<ButtonProps> = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ size = "medium", float = "none", transparent = true, tooltip, $iconHoverColor, children, ...rest }, ref) => {
    return (
      <>
        {tooltip ? (
          <Tippy content={tooltip} delay={1}>
            <Wrapper type={"button"} ref={ref} size={size} float={float} transparent={transparent} $iconHoverColor={$iconHoverColor} {...rest}>
              {children}
            </Wrapper>
          </Tippy>
        ) : (
          <Wrapper type={"button"} ref={ref} size={size} float={float} transparent={transparent} $iconHoverColor={$iconHoverColor} {...rest}>
            {children}
          </Wrapper>
        )}
      </>
    )
  }
)
