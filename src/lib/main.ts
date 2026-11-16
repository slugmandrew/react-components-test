/**
 * Main entry point for the library. Anything that needs to be exported should be done so here.
 */

// Components
export { AccountDrawer, type AccountDrawerProps } from "./components/AccountDrawer/AccountDrawer"
export { ActionCard, type ActionCardProps } from "./components/ActionCard/ActionCard"
export { ActionIcon, type ActionIconProps } from "./components/ActionIcon/ActionIcon"
export { AppLayout, type AppLayoutProps } from "./components/AppLayout/AppLayout"
export { AppStatus, type AppStatusProps } from "./components/AppStatus/AppStatus"
export { AppSwitcher } from "./components/AppSwitcher/AppSwitcher"
export { BaseActionCard, type BaseActionCardProps } from "./components/BaseActionCard/BaseActionCard"
export { BaseItem, type BaseItemProps } from "./components/BaseItem/BaseItem"
export { BaseModal, type BaseModalProps, type CommonModalProps } from "./components/BaseModal/BaseModal"
export { Boundary, type BoundaryProps, type BoundaryErrorKind } from "./components/Boundary/Boundary"
export { Button, type ButtonProps } from "./components/Button/Button"
export { CardFlexWrapper } from "components/CardFlexWrapper/CardFlexWrapper"
export { CardGrid } from "./components/CardGrid/CardGrid"
export { CardOptionalSection } from "./components/CardOptionalSection/CardOptionalSection"
export { CardSectionTitle } from "./components/CardSectionTitle/CardSectionTitle"
export { CheckboxCard, type CheckboxCardProps } from "./components/CheckboxCard/CheckboxCard"
export { CheckboxCardGroup } from "./components/CheckboxCardGroup/CheckboxCardGroup"
export { ColorSchemeToggle } from "./components/ColorSchemeToggle/ColorSchemeToggle"
export { ConfirmationModal } from "./components/ConfirmationModal/ConfirmationModal"
export { CopyableTextInput, type CopyableTextInputProps } from "./components/CopyableTextInput/CopyableTextInput"
export { CopyablePasswordInput, type CopyablePasswordInputProps } from "./components/CopyablePasswordInput/CopyablePasswordInput"
export { DocumentPagination, type DocumentPaginationProps } from "./components/DocumentPagination/DocumentPagination"
export {
  DocumentViewer,
  type DocumentViewerProps,
  type DocumentViewerPagingProps,
  type DocumentHighlightOperator,
} from "./components/DocumentViewer/DocumentViewer"
export { getPdfPage, renderPageAtScale, type PdfPage } from "./components/DocumentViewer/PdfWorker"
export { ErrorDisplay, type ErrorDisplayProps } from "./components/ErrorDisplay/ErrorDisplay"
export { ErrorReference, type ErrorReferenceProps, serialiseErrorReference } from "./components/ErrorReference/ErrorReference"
export { ExpandablePanel } from "./components/ExpandablePanel/ExpandablePanel"
export { FeatureStatus, FeatureStatusGrid } from "./components/FeatureStatus/FeatureStatus"
export { FormpipeMantineProvider } from "./components/FormpipeMantineProvider/FormpipeMantineProvider"
export { Header, type CustomLogoConfig, type HeaderProps } from "./components/Header/Header"
export { Icon, type IconProps } from "./components/Icon/Icon"
export { IconStack, type IconStackProps } from "./components/IconStack/IconStack"
export { ItemDescription } from "./components/ItemDescription/ItemDescription"
export { ItemStat, ItemStatGroup } from "./components/ItemStat/ItemStat"
export { InfoCard, type InfoCardProps } from "./components/InfoCard/InfoCard"
export { InfoModal } from "./components/InfoModal/InfoModal"
export { LoadingSpinner, type LoadingSpinnerProps } from "./components/LoadingSpinner/LoadingSpinner"
export { ListItem, type ListItemProps } from "./components/ListItem/ListItem"
export { MessageBox } from "./components/MessageBox/MessageBox"
export { NotFound, type NotFoundProps } from "./components/NotFound/NotFound"
export { NotificationDrawer } from "./components/NotificationDrawer/NotificationDrawer"
export { Page, type PageProps, SimplePage } from "./components/Page/Page"
export { PageHeader, type PageHeaderProps } from "./components/PageHeader/PageHeader"
export { Paper, type PaperProps } from "./components/Paper/Paper"
export { QuickNavigation, type QuickNavigationProps } from "./components/QuickNavigation/QuickNavigation"
export { RowGrid } from "components/RowGrid/RowGrid"
export { SectionHeader } from "./components/SectionHeader/SectionHeader"
export { SectionHeading } from "./components/SectionHeading/SectionHeading"
export { SelectionActionBar, type SelectionActionBarProps, type SelectionAction } from "./components/SelectionActionBar/SelectionActionBar"
export { Sidebar, type SidebarProps } from "./components/Sidebar/Sidebar"
export { SideDrawer } from "./components/SideDrawer/SideDrawer"
export { SideDrawerTabbed, type SideDrawerTab, type SideDrawerTabbedProps } from "./components/SideDrawerTabbed/SideDrawerTabbed"
export { SidePanel, type SidePanelProps } from "./components/SidePanel/SidePanel"
export { StatCard, type StatCardProps } from "./components/StatCard/StatCard"
export { SuspenseSpinner, type SuspenseSpinnerProps } from "./components/SuspenseSpinner/SuspenseSpinner"
export {
  Table,
  type TableProps,
  type TablePaginationProps,
  type TablePinningProps,
  type TableSelectionProps,
  type TableSortingProps,
  type TableVisibilityProps,
} from "./components/Table/Table"
export { Title, type TitleProps } from "./components/Title/Title"
export { ToggleButtons, type ToggleButtonsProps } from "./components/ToggleButtons/ToggleButtons"
export { UserCard, type UserCardProps } from "./components/UserCard/UserCard"

// Hooks
export { useConfirmModal } from "./hooks/useModal"
export { useGlobalStore } from "./hooks/useGlobalStore"
export { useToast } from "./hooks/useToast"
export { useDesktopSidebarExpandedStorage } from "./hooks/useDesktopSidebarExpandedStorage"
export { useSideDrawer } from "./hooks/useSideDrawer"
export { useSideDrawerWithDirtyState } from "./hooks/useSideDrawerWithDirtyState"
export { useChangeHandling } from "./hooks/useChangeHandling"
export { useLockBodyScroll } from "./hooks/useLockBodyScroll"
export { useIsMobile } from "./hooks/useIsMobile"
export { useIsTablet } from "./hooks/useIsTablet"
export { useIsWidescreen } from "./hooks/useIsWidescreen"
export { useRequestedState } from "./hooks/useRequestedState"
export { useCloseSideDrawer } from "./hooks/useCloseSideDrawer"

// Types
export * from "../global/types"
export type { UseChangeHandlingReturn } from "./hooks/useChangeHandling"
export type { RequestedStateSetter } from "./hooks/useRequestedState"
export type { ErrorReferenceData } from "./components/ErrorReference/ErrorReference"
export type { ToggleButtonOption } from "./components/ToggleButtons/ToggleButtons"

// Collection browsing
export { CollectionLayout, CollectionPagination, type CollectionLayoutProps, type CollectionPaginationProps } from "./components/Collection/Collection"
export {
  CollectionFilter,
  CollectionSortControl,
  CollectionViewControl,
  CollectionDensityControl,
  CollectionDisplayOptions,
  type CollectionViewControlProps,
  type CollectionDensityControlProps,
  type CollectionFilterProps,
  type CollectionSortControlProps,
  type CollectionDisplayOptionsProps,
} from "./components/Collection/CollectionControls"
export {
  useCollection,
  type CollectionOptions,
  type CollectionController,
  type CollectionGrouping,
  type CollectionGroupDefinition,
  type CollectionGroup,
} from "./hooks/useCollection"
export {
  namedCollection,
  userCollection,
  compareCollectionItems,
  matchesCollectionItem,
  filterCollectionTree,
  clampCollectionPage,
  type CollectionView,
  type CollectionDensity,
  type CollectionSort,
  type CollectionAccessors,
} from "./utils/collection"
