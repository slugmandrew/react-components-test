import { HomePage } from "./pages/HomePage"
import { FC } from "react"
import { Route } from "wouter"
import { Routes } from "./routes"
import NotificationsSystem from "./pages/NotificationsSystem"
import { PlaywrightShowcasePage } from "./pages/showcase/PlaywrightShowcasePage"
import { ActionCardPage } from "./pages/showcase/ActionCardPage"
import { SectionHeadingPage } from "./pages/showcase/SectionHeadingPage"
import { UserCardPage } from "./pages/showcase/UserCardPage"
import { SelectPage } from "./pages/showcase/SelectPage"
import { ModalPage } from "./pages/showcase/ModalPage"
import { SideDrawerPage } from "./pages/showcase/SideDrawerPage"
import { MultiSelectPage } from "./pages/showcase/MultiSelectPage"
import { TablePage } from "./pages/showcase/TablePage"
import { SideDrawerTabbedPage } from "./pages/showcase/SideDrawerTabbedPage"
import { SidePanelPage } from "./pages/showcase/SidePanelPage"
import { InputPage } from "./pages/showcase/InputPage"
import { SegmentedControlPage } from "./pages/showcase/SegmentedControlPage"
import { DatePickerPage } from "./pages/showcase/DatePickerPage"

import { LoadingSpinnerPage } from "./pages/showcase/LoadingSpinnerPage"
import { SuspenseSpinnerPage } from "./pages/showcase/SuspenseSpinnerPage"
import { ErrorReferencePage } from "./pages/showcase/ErrorReferencePage"
import { NotFoundPage } from "./pages/showcase/NotFoundPage"
import { ErrorDisplayPage } from "./pages/showcase/ErrorDisplayPage"
import { BoundaryPage } from "./pages/showcase/BoundaryPage"
import { AppStatusPage } from "./pages/showcase/AppStatusPage"
import { ToggleButtonsPage } from "./pages/showcase/ToggleButtonsPage"
import { QuickNavigationPage } from "./pages/showcase/QuickNavigationPage"

export const Router: FC = () => {
  return (
    <>
      <Route path={Routes.Home} component={HomePage} />
      <Route path={Routes.PlaywrightShowcase.Main} component={PlaywrightShowcasePage} />
      {/* Cards */}
      <Route path={Routes.PlaywrightShowcase.ActionCard} component={ActionCardPage} />
      <Route path={Routes.PlaywrightShowcase.SectionHeading} component={SectionHeadingPage} />
      <Route path={Routes.PlaywrightShowcase.UserCard} component={UserCardPage} />
      {/* Panels */}
      <Route path={Routes.PlaywrightShowcase.Modal} component={ModalPage} />
      <Route path={Routes.PlaywrightShowcase.SideDrawer} component={SideDrawerPage} />
      <Route path={Routes.PlaywrightShowcase.SideDrawerTabbed} component={SideDrawerTabbedPage} />
      <Route path={Routes.PlaywrightShowcase.SidePanel} component={SidePanelPage} />
      {/* Inputs */}
      <Route path={Routes.PlaywrightShowcase.ToggleButtons} component={ToggleButtonsPage} />
      <Route path={Routes.PlaywrightShowcase.DatePicker} component={DatePickerPage} />
      <Route path={Routes.PlaywrightShowcase.Input} component={InputPage} />
      <Route path={Routes.PlaywrightShowcase.Select} component={SelectPage} />
      <Route path={Routes.PlaywrightShowcase.MultiSelect} component={MultiSelectPage} />
      <Route path={Routes.PlaywrightShowcase.SegmentedControl} component={SegmentedControlPage} />
      {/* Table */}
      <Route path={Routes.PlaywrightShowcase.Table} component={TablePage} />
      {/* Loading and errors */}
      <Route path={Routes.PlaywrightShowcase.LoadingSpinner} component={LoadingSpinnerPage} />
      <Route path={Routes.PlaywrightShowcase.SuspenseSpinner} component={SuspenseSpinnerPage} />
      <Route path={Routes.PlaywrightShowcase.Boundary} component={BoundaryPage} />
      <Route path={Routes.PlaywrightShowcase.NotFound} component={NotFoundPage} />
      <Route path={Routes.PlaywrightShowcase.ErrorDisplay} component={ErrorDisplayPage} />
      <Route path={Routes.PlaywrightShowcase.ErrorReference} component={ErrorReferencePage} />
      <Route path={Routes.PlaywrightShowcase.AppStatus} component={AppStatusPage} />
      {/* Navigation */}
      <Route path={Routes.PlaywrightShowcase.QuickNavigation} component={QuickNavigationPage} />
      {/* Other Pages */}
      <Route path={Routes.NotificationsSystem} component={NotificationsSystem} />
    </>
  )
}
