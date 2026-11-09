import { FC, ReactNode } from "react"
import { Stack } from "@mantine/core"

/**
 * Parent for ListItems
 */
export const RowGrid: FC<{ children: ReactNode }> = ({ children }) => <Stack gap={0}>{children}</Stack>
