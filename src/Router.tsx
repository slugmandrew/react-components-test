import { FC } from "react"
import { Route } from "wouter"
import { Routes } from "./routes"
import NotificationsSystem from "./pages/NotificationsSystem"
import { PlaywrightShowcasePage } from "./pages/showcase/PlaywrightShowcasePage"
import { ActionCardPage } from "./pages/showcase/ActionCardPage"
import { UserCardPage } from "./pages/showcase/UserCardPage"

export const Router: FC = () => {
  return (
    <>
      <Route path={Routes.Home}>Home</Route>
      <Route path={Routes.PlaywrightShowcase.Main} component={PlaywrightShowcasePage} />
      <Route path={Routes.PlaywrightShowcase.ActionCard} component={ActionCardPage} />
      <Route path={Routes.PlaywrightShowcase.UserCard} component={UserCardPage} />
      <Route path={Routes.PlaywrightShowcase.Modal}>Modal Page</Route>
      <Route path={Routes.NotificationsSystem} component={NotificationsSystem} />
    </>
  )
}
