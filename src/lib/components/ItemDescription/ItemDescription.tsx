import { FC, ReactNode } from "react"
import { Text } from "@mantine/core"
import classes from "./ItemDescription.module.css"

export const ItemDescription: FC<{ children: ReactNode }> = ({ children }) => <Text className={classes.itemDescription}>{children || "No description"}</Text>
