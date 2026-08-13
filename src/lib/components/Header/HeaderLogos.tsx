"use client"

import { FC, ReactNode, useState } from "react"
import { Group, Image, useComputedColorScheme } from "@mantine/core"
import LasernetLogoLightMode from "../../../public/lasernet-logo-symbol-red.svg"
import LasernetLogoDarkMode from "../../../public/lasernet-logo-symbol-white.svg"
import { useIsMobile } from "../../hooks/useIsMobile"

/**
 * Header Logos props
 * @param logoLightModeSrc - customer logo image to replace the default branding in light mode
 * @param logoDarkModeSrc - customer logo image to replace the default branding in dark mode
 * @param title - a fallback component to display in place of application logo if not provided
 * @param logoAlt - alt text for the application logo (accessibility)
 */
export type HeaderLogoProps = {
  logoLightModeSrc?: string
  logoDarkModeSrc?: string
  title?: ReactNode
  logoAlt?: string
}

/**
 * Renders a customer logo for the active color mode, falling back to the default crest and title.
 */
export const HeaderLogos: FC<HeaderLogoProps> = ({ logoLightModeSrc, logoDarkModeSrc, title, logoAlt }) => {
  const colorScheme = useComputedColorScheme()
  const isLightMode = colorScheme === "light"
  const isMobile = useIsMobile()
  const activeLogoSrc = isLightMode ? logoLightModeSrc : logoDarkModeSrc
  const [failedLogoSrc, setFailedLogoSrc] = useState<string>()
  const showCustomerLogo = activeLogoSrc && activeLogoSrc !== failedLogoSrc

  return (
    <Group gap={5} wrap={"nowrap"} style={isMobile ? undefined : { cursor: "pointer" }}>
      {showCustomerLogo ? (
        <Image p={"sm"} src={activeLogoSrc} h={50} w={"auto"} fit={"contain"} alt={logoAlt} onError={() => setFailedLogoSrc(activeLogoSrc)} />
      ) : (
        <>
          <Image p={"sm"} src={isLightMode ? LasernetLogoLightMode : LasernetLogoDarkMode} h={50} w={"auto"} fit={"contain"} alt="Formpipe crest logo" />
          {title}
        </>
      )}
    </Group>
  )
}
