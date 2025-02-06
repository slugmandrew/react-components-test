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

  return (
    <>
      {/** Desktop */}
      <Group gap={5} wrap={"nowrap"} visibleFrom={"sm"} style={{ cursor: "pointer" }}>
        <Image p={"sm"} src={colorScheme === "dark" ? FormpipeLogoDarkMode : FormpipeLogoLightMode} h={50} w={"auto"} fit={"contain"} />
        {logoLightModeSrc && colorScheme === "light" ? (
          <Image p={0} src={logoLightModeSrc} fit={"contain"} h={18} w={"auto"} />
        ) : colorScheme === "light" ? (
          title
        ) : null}
        {logoDarkModeSrc && colorScheme === "dark" ? (
          <Image p={0} src={logoDarkModeSrc} fit={"contain"} h={18} w={"auto"} />
        ) : colorScheme === "dark" ? (
          title
        ) : null}
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7ec3b33 (changed hardcoded widths to use auto)
        <Image p={"sm"} src={colorScheme === "dark" ? FormpipeLogoDarkMode : FormpipeLogoLightMode} h={50} w={"auto"} fit={"contain"} />
        {logoLightModeSrc && colorScheme === "light" ? (
          <Image p={0} src={logoLightModeSrc} fit={"contain"} h={18} w={"auto"} />
        ) : colorScheme === "light" ? (
          title
        ) : null}
        {logoDarkModeSrc && colorScheme === "dark" ? (
          <Image p={0} src={logoDarkModeSrc} fit={"contain"} h={18} w={"auto"} />
        ) : colorScheme === "dark" ? (
          title
        ) : null}
<<<<<<< HEAD
=======
>>>>>>> a5b4e2e (added width param to header logo image component to fix missing log in Firefox)
=======
>>>>>>> 7ec3b33 (changed hardcoded widths to use auto)
      </Group>
      {/** Mobile */}
      <Group gap={5} wrap={"nowrap"} hiddenFrom={"sm"}>
        <Image p={"sm"} src={colorScheme === "dark" ? FormpipeLogoDarkMode : FormpipeLogoLightMode} h={50} w={"auto"} fit={"contain"} />
        {logoLightModeSrc && colorScheme === "light" ? (
<<<<<<< HEAD
<<<<<<< HEAD
          <Image p={0} src={logoLightModeSrc} fit={"contain"} h={18} w={"auto"} />
=======
          <Image p={0} src={logoLightModeSrc} fit={"contain"} w={"auto"} h={18} />
>>>>>>> a5b4e2e (added width param to header logo image component to fix missing log in Firefox)
=======
          <Image p={0} src={logoLightModeSrc} fit={"contain"} h={18} w={"auto"} />
>>>>>>> 7ec3b33 (changed hardcoded widths to use auto)
        ) : colorScheme === "light" ? (
          title
        ) : null}
        {logoDarkModeSrc && colorScheme === "dark" ? (
<<<<<<< HEAD
<<<<<<< HEAD
          <Image p={0} src={logoDarkModeSrc} fit={"contain"} h={18} w={"auto"} />
=======
          <Image p={0} src={logoDarkModeSrc} fit={"contain"} w={"auto"} h={18} />
>>>>>>> a5b4e2e (added width param to header logo image component to fix missing log in Firefox)
=======
          <Image p={0} src={logoDarkModeSrc} fit={"contain"} h={18} w={"auto"} />
>>>>>>> 7ec3b33 (changed hardcoded widths to use auto)
        ) : colorScheme === "dark" ? (
          title
        ) : null}
      </Group>
    </>
  )
}
