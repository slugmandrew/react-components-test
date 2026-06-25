import { Title as MantineTitle } from "@mantine/core"
import { forwardRef, useLayoutEffect } from "react"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import classes from "./Title.module.css"

export type TitleProps = {
  children: string
  /** Sets tabIndex to -1 so the title can receive programmatic focus without entering the tab order. */
  autoFocusTitle?: boolean
  highlight?: string | number
  icon?: FormpipeIcon
  firstMatch?: boolean
  matchCase?: boolean
  subtitle?: boolean
}

const color = "var(--surface-color)"

function splitTitleFromWord(title: string, firstMatch: boolean, matchCase: boolean, highlight: string) {
  let matched = false
  const regex = new RegExp(`(${highlight})`, `${firstMatch ? "g" : ""}${matchCase ? "" : "i"}`)
  return title
    .split(regex)
    .filter((x) => x.length > 0)
    .map((x, i) => {
      if (regex.test(x) && !matched) {
        matched = firstMatch
        return (
          <span key={`title-${i}`} style={{ color }}>
            {x}
          </span>
        )
      }
      return <span key={`title-${i}`}>{x}</span>
    })
}

const splitTitleFromIndex = (title: string, highlight: number) =>
  title.split(" ").map((word, i) =>
    // I think this is a rare instance where it makes sense to use a 1-based index
    i + 1 === highlight ? (
      <span key={`title-${i}`} style={{ color }}>
        {word}
      </span>
    ) : (
      <span key={`title-${i}`}> {word} </span> // spaces added to separate the words
    ),
  )

/**
 * Title component with highlighting feature
 * @param children - The title text
 * @param autoFocusTitle - Boolean which determines if the title can receive programmatic focus.
 * @param highlight - The text to highlight, or the index of a word to highlight
 * @param icon - The iconType to display next to the title
 * @param firstMatch - Whether the first word should be highlighted or all matches
 * @param matchCase - Whether the matching should be case-sensitive
 * @param subtitle - If the title is a subtitle
 */
export const Title = forwardRef<HTMLHeadingElement, TitleProps>(
  ({ children, autoFocusTitle, icon, highlight, firstMatch = true, matchCase = false, subtitle = false }) => {
    // If an icon is provided, build the icon component
    const iconComponent = icon ? (
      <span style={{ marginRight: subtitle ? 10 : 15 }}>
        <Icon name={icon} size={"2xs"} />
      </span>
    ) : null

    useLayoutEffect(() => {
      if (autoFocusTitle) {
        const title = document.querySelector("h1")
        title?.focus()
      }
    }, [])

    // Either just return the children, split the title from the index, or split the title from the word
    const textComponent = !highlight
      ? children
      : typeof highlight === "number"
        ? splitTitleFromIndex(children, highlight)
        : splitTitleFromWord(children, firstMatch, matchCase, highlight)

    return (
      <MantineTitle classNames={classes} order={subtitle ? 2 : 1} title={children} tabIndex={autoFocusTitle ? -1 : undefined}>
        {iconComponent}
        {textComponent}
      </MantineTitle>
    )
  },
)

Title.displayName = "Title"
