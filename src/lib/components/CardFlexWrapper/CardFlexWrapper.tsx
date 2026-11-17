import { FC, ReactNode } from "react"
import classes from "./CardFlexWrapper.module.css"

export type CardFlexWrapperProps = {
  children: ReactNode
}

export const CardFlexWrapper: FC<CardFlexWrapperProps> = ({ children }) => {
  return <div className={classes.cardFlexWrapper}>{children}</div>
}
