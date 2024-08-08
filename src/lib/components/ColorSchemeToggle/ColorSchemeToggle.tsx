import { FC } from "react"
import { ActionIcon, useMantineColorScheme } from "@mantine/core"
import { Icon } from "../Icon/Icon"

export const ColorSchemeToggle: FC = () => {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  const isLight = colorScheme === "light"
  return (
    <ActionIcon variant="subtle" aria-label="Color Scheme Toggle">
      <Icon name={isLight ? "moon" : "sun-bright"} size={"lg"} onClick={() => setColorScheme(isLight ? "dark" : "light")} />
    </ActionIcon>
  )
}
