import { FC, ReactNode } from "react"
import { Stack } from "@mantine/core"

/**
 * Parent for ListItems
 */
export const RowGrid: FC<{ bordered?: boolean; children: ReactNode }> = ({ bordered, children }) => (
  <Stack bd={bordered ? "1px solid var(--border-color)" : undefined} gap={0}>
    {children}
  </Stack>
)
