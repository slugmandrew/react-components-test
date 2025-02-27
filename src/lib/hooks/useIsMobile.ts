import { useMediaQuery } from "@mantine/hooks"

/**
 * Hook to determine if the current screen size is mobile.
 *
 * Centralised so we can change the screen width for mobile in one place.
 */
export const useIsMobile = () => {
  return useMediaQuery("(max-width: 768px)")
}
