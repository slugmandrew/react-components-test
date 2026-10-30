import { FC } from "react"
import { Redirect } from "wouter"
import { Routes } from "../../routes"

export const PlaywrightShowcasePage: FC = () => {
  return <Redirect to={Routes.PlaywrightShowcase.ActionCard} replace />
}
