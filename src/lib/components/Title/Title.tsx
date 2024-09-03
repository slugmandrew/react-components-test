import { Title as MantineTitle } from "@mantine/core"
import { FC } from "react"
import { FormpipeColor, FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type TitleProps = {
  children: string
  seperator?: string
  icon?: FormpipeIcon
  color?: FormpipeColor
  subtitle?: boolean
}

/**
 * Title component with highlighting feature
 * @param children - The title text
 * @param icon - The iconType to display next to the title
 * @param color - The color of the title highlighted text
 * @param seperator - The index of the word to highlight
 * @param subtitle - If the title is a subtitle
 */
export const Title: FC<TitleProps> = ({ children, icon, color = "primary", seperator = "^", subtitle = false }) => {
  // If an icon is provided, build the icon component
  const iconComponent = icon ? (
    <span className="margin10">
      <Icon name={icon} size={"2xs"} />
    </span>
  ) : null

  // If highlighted index is provided as null, no highlighting is done
  if (highlightedText === undefined) {
    return (
      <MantineTitle order={subtitle ? 2 : 1}>
        {iconComponent}
        {children}
      </MantineTitle>
    )
  }

  // Split the title into words
  const sections = children.split(seperator)
  // get words before and after the highlighted word


  return (
    <MantineTitle order={subtitle ? 2 : 1}>
      {iconComponent}
      {
        sections.map((block, index) => (
          index % 2 === 0 ? (
            <span >{block}</span>
          ) : (
            <span style={{ color: `var(--mantine-color-${color}-text)` }}>
              {block}
            </span>
          )
        ))
      }
    </MantineTitle>
  )
}
