"use client"

import { FC, ReactNode } from "react"
import { Group, Image, useComputedColorScheme } from "@mantine/core"
import FormpipeLogoLightMode from "../../../public/formpipe-symbol.svg"
import FormpipeLogoDarkMode from "../../../public/formpipe-symbol-white.svg"

/**
 * Header Logos props
 * @param logoLightModeSrc - application logo component to be displayed right of Formpipe "crest" logo in "light mode"
 * @param logoDarkModeSrc - application logo component to be displayed right of Formpipe "crest" logo in "dark mode"
 * @param title - a fallback component to display in place of application logo if not provided
 */
export type HeaderLogoProps = {
  logoLightModeSrc?: string
  logoDarkModeSrc?: string
  title?: ReactNode
}

/**
 * Header Logos component that is used for rendering the Formpipe "crest" logo and either passed application logo
 * or passed title component
 */
export const HeaderLogos: FC<HeaderLogoProps> = ({ logoLightModeSrc, logoDarkModeSrc, title }) => {
  const colorScheme = useComputedColorScheme()

  const isLightMode = colorScheme === "light"
  const isDarkMode = !isLightMode

  return (
    <>
      {/* Desktop */}
      <Group gap={5} wrap={"nowrap"} visibleFrom={"sm"} style={{ cursor: "pointer" }}>
        <Image p={"sm"} src={isDarkMode ? FormpipeLogoDarkMode : FormpipeLogoLightMode} h={50} w={"auto"} fit={"contain"} />
        {logoLightModeSrc && isLightMode ? <Image p={0} src={logoLightModeSrc} fit={"contain"} h={18} w={"auto"} /> : isLightMode && title}
        {logoDarkModeSrc && isDarkMode ? <Image p={0} src={logoDarkModeSrc} fit={"contain"} h={18} w={"auto"} /> : isDarkMode && title}
      </Group>
      {/* Mobile */}
      <Group gap={5} wrap={"nowrap"} hiddenFrom={"sm"}>
        <Image p={"sm"} src={isDarkMode ? FormpipeLogoDarkMode : FormpipeLogoLightMode} h={50} w={"auto"} fit={"contain"} />
        {logoLightModeSrc && isLightMode ? <Image p={0} src={logoLightModeSrc} fit={"contain"} w={"auto"} h={18} /> : isLightMode && title}
        {logoDarkModeSrc && isDarkMode ? <Image p={0} src={logoDarkModeSrc} fit={"contain"} w={"auto"} h={18} /> : isDarkMode && title}
      </Group>
    </>
  )
}
