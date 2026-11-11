import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { Box, ButtonGroup, Select, Popover, Stack, Switch, Text, TextInput, TextInputProps } from "@mantine/core"
import { CollectionController, CollectionGrouping } from "../../hooks/useCollection"
import { FC, ReactNode, useRef } from "react"
import { CollectionDensity, CollectionView } from "../../utils/collection"

export type CollectionFilterProps = Pick<CollectionController<unknown>, "label" | "query" | "setQuery"> & {
  variant?: TextInputProps["variant"]
}
export type CollectionSortControlProps = Pick<CollectionController<unknown>, "label" | "sort" | "setSort"> & {
  sortLabel?: string
}
export type CollectionViewControlProps = Pick<CollectionController<unknown>, "label" | "view" | "setView">
export type CollectionDensityControlProps = Pick<CollectionController<unknown>, "label" | "density" | "setDensity">
export type CollectionDisplayOptionsProps = Pick<
  CollectionController<unknown>,
  "label" | "sort" | "setSort" | "view" | "setView" | "density" | "setDensity" | "groupBy" | "setGroupBy"
> & {
  groupings: Pick<CollectionGrouping<unknown>, "value" | "label">[]
  views?: boolean
  sortLabel?: string
  sortControl?: ReactNode
  children?: ReactNode
}

/**
 * Filters a collection using its shared controller, including a clear action.
 * Spread the same page-owned controller into controls and results, wherever they render.
 * @param label - Plural collection label used for accessible names and placeholder.
 * @param query - Current filter text.
 * @param setQuery - Updates the query, including clearing it to an empty string.
 * @param variant - Optional Mantine input variant.
 */
export const CollectionFilter: FC<CollectionFilterProps> = ({ label, query, setQuery, variant }) => {
  return (
    <TextInput
      miw={0}
      w={{ base: 128, sm: 320 }}
      variant={variant}
      aria-label={`Filter ${label}`}
      placeholder={`Filter ${label}`}
      value={query}
      onChange={(event) => setQuery(event.currentTarget.value)}
      leftSection={<Icon name={"magnifying-glass"} />}
      rightSection={
        query ? <ActionIcon icon={"xmark"} size={"md"} variant={"subtle"} aria-label={`Clear ${label} filter`} onClick={() => setQuery("")} /> : undefined
      }
    />
  )
}

/**
 * Selects ascending or descending label order and resets pagination through the controller.
 * @param label - Plural collection label used for the accessible name.
 * @param sort - Current label sort direction.
 * @param setSort - Updates the sort direction; the collection controller resets pagination.
 * @param sortLabel - Name of the sorted field; defaults to "Label".
 */
export const CollectionSortControl: FC<CollectionSortControlProps> = ({ label, sort, setSort, sortLabel = "Label" }) => {
  const props = {
    label: "Sort by",
    "aria-label": `Sort ${label}`,
    value: sort,
    data: [
      { value: "asc", label: `${sortLabel} A–Z` },
      { value: "desc", label: `${sortLabel} Z–A` },
    ],
  }
  return <Select {...props} allowDeselect={false} comboboxProps={{ withinPortal: false }} onChange={(value) => setSort(value === "desc" ? "desc" : "asc")} />
}

/**
 * Switches grid/list presentation. The selected button is disabled; focus moves to the
 * containing group after activation so keyboard focus stays within these controls.
 * @param label - Plural collection label used for the accessible group name.
 * @param view - Current effective grid/list view.
 * @param setView - Updates the view without resetting pagination.
 */
export const CollectionViewControl: FC<CollectionViewControlProps> = ({ label, view, setView }) => {
  const groupRef = useRef<HTMLDivElement>(null)
  const changeView = (nextView: CollectionView) => {
    setView(nextView)
    // The selected button becomes disabled; keep keyboard focus inside the controls.
    groupRef.current?.focus()
  }
  return (
    <Box ref={groupRef} tabIndex={-1}>
      <Text size={"md"} fw={700} mb={4}>
        View
      </Text>
      <ButtonGroup aria-label={`${label} view`}>
        <Button
          size={"sm"}
          fullWidth
          variant={"outline"}
          disabled={view === "grid"}
          leftIcon={"table-cells"}
          aria-label={"Toggle Grid View"}
          aria-pressed={view === "grid"}
          onClick={() => changeView("grid")}>
          Grid
        </Button>
        <Button
          size={"sm"}
          fullWidth
          variant={"outline"}
          disabled={view === "list"}
          leftIcon={"list-ul"}
          aria-label={"Toggle List View"}
          aria-pressed={view === "list"}
          onClick={() => changeView("list")}>
          List
        </Button>
      </ButtonGroup>
    </Box>
  )
}

/**
 * Switches item density without resetting pagination. The selected button is disabled;
 * focus moves to the containing group after activation, matching the view control.
 * @param label - Plural collection label used for accessible names.
 * @param density - Current effective item density.
 * @param setDensity - Updates density for both grid and list renderers.
 */
export const CollectionDensityControl: FC<CollectionDensityControlProps> = ({ label, density, setDensity }) => {
  const groupRef = useRef<HTMLDivElement>(null)
  const changeDensity = (nextDensity: CollectionDensity) => {
    setDensity(nextDensity)
    groupRef.current?.focus()
  }
  return (
    <Box ref={groupRef} tabIndex={-1}>
      <Text size={"md"} fw={700} mb={4}>
        Density
      </Text>
      <ButtonGroup aria-label={`${label} density`}>
        <Button
          size={"sm"}
          fullWidth
          variant={"outline"}
          disabled={density === "regular"}
          aria-label={`Regular density for ${label}`}
          aria-pressed={density === "regular"}
          onClick={() => changeDensity("regular")}>
          Regular
        </Button>
        <Button
          size={"sm"}
          fullWidth
          variant={"outline"}
          disabled={density === "compact"}
          aria-label={`Compact density for ${label}`}
          aria-pressed={density === "compact"}
          onClick={() => changeDensity("compact")}>
          Compact
        </Button>
      </ButtonGroup>
    </Box>
  )
}

/**
 * Opens a focus-trapped display-options popover and returns focus to its trigger on close.
 * Presentation state stays in the shared controller. A single grouping becomes a switch;
 * multiple groupings become a selector, and no grouping control appears when none are declared.
 * @param label - Plural collection label used for accessible names.
 * @param sort - Current label sort direction.
 * @param setSort - Updates the sort direction.
 * @param view - Current effective grid/list view.
 * @param setView - Updates the view.
 * @param density - Current item density, shared by grid and list views. Available even when the view switcher is hidden.
 * @param setDensity - Updates item density without resetting the current page.
 * @param groupBy - Current grouping value, or "none".
 * @param groupings - Available grouping values and labels; definitions and membership stay in the controller.
 * @param setGroupBy - Selects a grouping value, or "none" to disable selectable grouping.
 * @param views - Whether to show grid/list controls; defaults to true and does not change the current view.
 * @param sortLabel - Sorted field label forwarded to CollectionSortControl; defaults to "Label".
 * @param sortControl - Optional replacement for the default sort selector.
 * @param children - Additional controls rendered after the built-in options.
 */
export const CollectionDisplayOptions: FC<CollectionDisplayOptionsProps> = ({
  label,
  sort,
  setSort,
  view,
  setView,
  density,
  setDensity,
  groupBy,
  groupings,
  setGroupBy,
  views = true,
  sortLabel,
  sortControl,
  children,
}) => {
  const grouping = groupings.length === 1 ? groupings[0] : undefined
  return (
    <Popover position={"bottom-end"} shadow={"md"} width={240} trapFocus returnFocus>
      <Popover.Target>
        <ActionIcon icon={"sliders"} variant={"subtle"} size={"lg"} aria-label={`Display options for ${label}`} tooltip={"Display options"} />
      </Popover.Target>
      <Popover.Dropdown aria-label={`Display options for ${label}`}>
        <Stack gap={"md"}>
          <Text size={"md"} fw={700}>
            Display options
          </Text>
          {sortControl ?? <CollectionSortControl label={label} sort={sort} setSort={setSort} sortLabel={sortLabel} />}
          {views && <CollectionViewControl label={label} view={view} setView={setView} />}
          <CollectionDensityControl label={label} density={density} setDensity={setDensity} />
          {grouping ? (
            <Switch
              label={`Group by ${grouping.label.toLowerCase()}`}
              checked={groupBy === grouping.value}
              onChange={(event) => setGroupBy(event.currentTarget.checked ? grouping.value : "none")}
            />
          ) : groupings.length > 1 ? (
            <Select
              label={"Group by"}
              value={groupBy}
              allowDeselect={false}
              comboboxProps={{ withinPortal: false }}
              onChange={(value) => setGroupBy(value ?? "none")}
              data={[{ value: "none", label: "None" }, ...groupings.map(({ value, label }) => ({ value, label }))]}
            />
          ) : null}
          {children}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}
