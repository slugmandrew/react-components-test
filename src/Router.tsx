import { FC } from "react"
import { Route } from "wouter"
import { Routes } from "./routes"
import { FormpipeComponents } from "./pages/FormpipeComponents"
import NotificationsSystem from "./pages/NotificationsSystem"

export const Router: FC = () => {
  return (
    <>
      <Route path={Routes.Home}>Home</Route>
      <Route path={Routes.FormpipeComponents}>
        <FormpipeComponents />
      </Route>
      <Route path={Routes.MantineComponents}>Mantine Components</Route>
      <Route path={Routes.NotificationsSystem}>
        <NotificationsSystem />
      </Route>
    </>
  )
}
