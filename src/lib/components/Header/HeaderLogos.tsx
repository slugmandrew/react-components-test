"use client"

import { FC, ReactNode, useState } from "react"
import { Group, Image, useComputedColorScheme } from "@mantine/core"
import LasernetLogoLightMode from "../../../public/lasernet-logo-symbol-red.svg"
import LasernetLogoDarkMode from "../../../public/lasernet-logo-symbol-white.svg"
import { useIsMobile } from "../../hooks/useIsMobile"

/**
 * CustomLogoConfig
 * @param logoLightModeSrc - customer logo image to replace the default branding in light mode
 * @param logoDarkModeSrc - customer logo image to replace the default branding in dark mode
 * @param logoAlt - alt text for the application logo (accessibility)
 */
export type CustomLogoConfig = {
  logoLightModeSrc: string
  logoDarkModeSrc: string
  logoAlt: string
}

/**
 * Header branding is either a complete custom-logo configuration or the default Lasernet logo with a product title.
 */
export type HeaderLogoProps = { customConfig: CustomLogoConfig; title?: never } | { customConfig?: never; title: ReactNode }

/**
 * Renders custom branding for the active color mode, or the default Lasernet crest and product title.
 * A custom logo that fails to load falls back to the Lasernet crest.
 */
export const HeaderLogos: FC<HeaderLogoProps> = ({ customConfig, title }) => {
  const colorScheme = useComputedColorScheme()
  const isLightMode = colorScheme === "light"
  const isMobile = useIsMobile()
  const activeLogoSrc = customConfig && (isLightMode ? customConfig.logoLightModeSrc : customConfig.logoDarkModeSrc)
  const [failedLogoSrc, setFailedLogoSrc] = useState<string>()
  const showCustomerLogo = customConfig !== undefined && activeLogoSrc !== failedLogoSrc

  return (
    <Group gap={5} wrap={"nowrap"} style={isMobile ? undefined : { cursor: "pointer" }}>
      {showCustomerLogo && customConfig ? (
        <Image p={"sm"} src={activeLogoSrc} h={40} w={"auto"} fit={"contain"} alt={customConfig.logoAlt} onError={() => setFailedLogoSrc(activeLogoSrc)} />
      ) : (
        <>
          <Image p={"sm"} src={isLightMode ? LasernetLogoLightMode : LasernetLogoDarkMode} h={50} w={"auto"} fit={"contain"} alt="Lasernet logo" />
          {title}
        </>
      )}
    </Group>
  )
}
