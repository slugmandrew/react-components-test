'use client'

import {Title as MantineTitle} from "@mantine/core";
import {FC} from "react";
import {colors} from "../../global/FormpipeThemeProvider";
import {IconType, iconTypeLookup} from "../../global/Constants";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";


// Define the color type as the keys of the colors object. Should be moved to a shared location later down the line
type FormpipeColor = keyof typeof colors

type TitleProps = {
    children: string
    icon?: IconType
    highlightedIndex?: number
    color?: FormpipeColor
    subtitle?: boolean
}

/**
 * Title component with highlighting feature
 * @param children - The title text
 * @param icon - The iconType to display next to the title
 * @param color - The color of the title highlighted text
 * @param highlightedIndex - The index of the word to highlight
 * @param subtitle - If the title is a subtitle
 */
export const Title: FC<TitleProps> = ({  children, icon, color = "primary", highlightedIndex, subtitle = false }) => {
    // If an icon is provided, build the icon component
    const iconDef = icon ? iconTypeLookup(icon) : null
    const iconComponent = iconDef ? <FontAwesomeIcon icon={iconDef} size={"2xs"} style={{marginRight: "15px"}} /> : null

    // If highlighted index is provided as null, no highlighting is done
    if (highlightedIndex === undefined) {
        return <MantineTitle order={subtitle ? 2 : 1}>{iconComponent}{children}</MantineTitle>
    }

    // Split the title into words
    const words = children.split(" ")
    // get words before and after the highlighted word
    const before = words.slice(0, highlightedIndex)
    const highlighted = words[highlightedIndex]
    const after = words.slice(highlightedIndex + 1)

    return (
        <MantineTitle order={subtitle ? 2 : 1}>
            {iconComponent}
            {before.length > 0 && `${before.join(" ")} `}
            <span style={{color: `var(--mantine-color-${color}-text)`}}>{highlighted}</span>
            {after.length > 0 && ` ${after.join(" ")}`}
        </MantineTitle>
    )
}