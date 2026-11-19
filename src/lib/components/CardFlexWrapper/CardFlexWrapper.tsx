import { FC, ReactNode } from "react"
import classes from "./CardFlexWrapper.module.css"
import { FormpipeLength } from "../../../global/types"
import { Flex } from "@mantine/core"

export type CardFlexWrapperProps = {
  minWidth?: FormpipeLength
  children: ReactNode
}

export const CardFlexWrapper: FC<CardFlexWrapperProps> = ({ minWidth, children }) => {
  return (
    <Flex className={classes.cardFlexWrapper} miw={minWidth}>
      {children}
    </Flex>
  )
}
