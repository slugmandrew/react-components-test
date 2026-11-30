import { FC, ReactNode } from "react"
import { Stack } from "@mantine/core"
import classes from "./RowGrid.module.css"

/**
 * Parent for ListItems
 */
export const RowGrid: FC<{ bordered?: boolean; children: ReactNode }> = ({ bordered, children }) => {
  return (
    <Stack className={classes.rowGrid} gap={0} mod={{ bordered }}>
      {children}
    </Stack>
  )
}
