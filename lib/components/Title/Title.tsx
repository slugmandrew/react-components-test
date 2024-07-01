import {Title as MantineTitle} from "@mantine/core";
import {FC} from "react";
import {colors} from "../../global/FormpipeThemeProvider";

// Define the color type as the keys of the colors object. Should be moved to a shared location later down the line
type FormpipeColor = keyof typeof colors

type TitleProps = {
    children: string
    color?: FormpipeColor
    size?: 1 | 2 | 3 | 4 | 5 | 6
    highlightedIndex?: number | null
}

/**
 * Title component with highlighting feature
 * @param children - The title text
 * @param color - The color of the title
 * @param size - The size of the title
 * @param highlightedIndex - The index of the word to highlight
 */
export const Title: FC<TitleProps> = ({  children, color = "primary", size = 3, highlightedIndex = 0  }) => {
    // If highlighted index is provided as null, no highlighting is done
    if (highlightedIndex === null) {
        return <MantineTitle order={size}>{children}</MantineTitle>
    }

    // Split the title into words
    const words = children.split(" ")
    // get words before and after the highlighted word
    const before = words.slice(0, highlightedIndex)
    const highlighted = words[highlightedIndex]
    const after = words.slice(highlightedIndex + 1)

    return (
        <MantineTitle order={size}>
            {before.length > 0 && `${before.join(" ")} `}
            <span style={{color: `var(--mantine-color-${color}-text)`}}>{highlighted}</span>
            {after.length > 0 && ` ${after.join(" ")}`}
        </MantineTitle>
    )
}