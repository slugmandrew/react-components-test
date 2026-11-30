import { FC, ReactNode } from "react"
import classes from "./CardOptionalSection.module.css"

export type CardOptionalSectionProps = {
  children: ReactNode
}

// in compact density we want to hide the children
export const CardOptionalSection: FC<CardOptionalSectionProps> = ({ children }) => {
  return <div className={classes.cardOptionalSection}>{children}</div>
}
