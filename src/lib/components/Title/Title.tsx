import { Title as MantineTitle } from "@mantine/core"
import { FC } from "react"
import { FormpipeColor, FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type TitleProps = {
  children: string
  highlight?: string 
  icon?: FormpipeIcon
  color?: FormpipeColor
  firstMatch?: boolean
  matchCase?: boolean
  subtitle?: boolean
}

type TextSegment = {
  text?: string
  highlight: boolean
}

/**
 * Title component with highlighting feature
 * @param children - The title text
 * @param icon - The iconType to display next to the title
 * @param color - The color of the title highlighted text
 * @param seperator - The index of the word to highlight
 * @param firstMatch - Whether the first word should be highlighted or all matches
 * @param matchCase - Whether the matching should be case sensitive
 * @param subtitle - If the title is a subtitle
 */
function splitTitle(title: string, firstMatch: boolean, matchCase: boolean, color: FormpipeColor, highlight?: string) {
  let matched: boolean = false
  if (highlight === undefined) return (<span>{title}</span>);
  const regex = new RegExp(`(${highlight})`, `${firstMatch ? "g": ""}${matchCase ? "": "i"}`);
  return title.split(regex)
    .filter(x => x.length > 0)
    .map((x, i) => {
      if (regex.test(x) && !matched) {
        matched = firstMatch;
        return (<span key={'title' + i} style={{ color: `var(--mantine-color-${color}-text)` }}>{x}</span>)
      }
      return (<span key={'title' + i}>{x}</span>)
    }); 
}
export const Title: FC<TitleProps> = ({ children, icon, color = "primary", highlight, firstMatch = true, matchCase = false,subtitle = false }) => {

  // If an icon is provided, build the icon component
  const iconComponent = icon ? (
    <span style={{ marginRight: subtitle ? 10 : 15 }}>
      <Icon name={icon} size={"2xs"} />
    </span>
  ) : null;

  // Split the title into words
  const sections = splitTitle(children,  firstMatch, matchCase, color, highlight)


  return (
    <MantineTitle order={subtitle ? 2 : 1}>
      {iconComponent}
      {sections}
    </MantineTitle>
  )
}
