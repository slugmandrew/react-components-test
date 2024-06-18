import {
    MantineColor,
    parseThemeColor,
    Title as MantineTitle,
    TitleProps as MantineTitleProps,
    useMantineTheme
} from "@mantine/core";
import {FC} from "react";


type TitleProps = {
    title: string
    color?: MantineColor
} & Pick<MantineTitleProps, "order">

export const Title: FC<TitleProps> = ({ title, order = 3, color = "primary" }) => {
    const theme = useMantineTheme()
    // Get the primary color from the theme and assign it to the color variable if no color is provided
    const parsedColor = parseThemeColor({color, theme}).value
    const [firstWord, ...restOfTheTitle] = title.split(" ");

    return (
        <MantineTitle order={order}>
            <span style={{color: parsedColor}}>{firstWord}</span>
            {restOfTheTitle.length > 0 && ` ${restOfTheTitle.join(" ")}`}
        </MantineTitle>
    );

}