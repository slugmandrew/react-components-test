import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Icon } from "../Icon/Icon"
import { Box, InputLabel, Popover, Select, Stack, Switch, Text, TextInput, TextInputProps } from "@mantine/core"
import { CollectionController, CollectionGrouping } from "../../hooks/useCollection"
import { FC, ReactNode } from "react"
import { CollectionDensity, CollectionView, ToggleButtons } from "../../main"

export type CollectionFilterProps = Pick<CollectionController<unknown>, "label" | "query" | "setQuery"> & {
  variant?: TextInputProps["variant"]
}

export type CollectionSortControlProps = Pick<CollectionController<unknown>, "label" | "sort" | "setSort"> & {
  sortLabel?: string
}

export type CollectionViewControlProps = Pick<CollectionController<unknown>, "label" | "view" | "setView"> &
  Partial<Pick<CollectionController<unknown>, "availableViews">>

export type CollectionDensityControlProps = Pick<CollectionController<unknown>, "label" | "density" | "setDensity"> &
  Partial<Pick<CollectionController<unknown>, "availableDensities">>

export type CollectionDisplayOptionsProps = Pick<
  CollectionController<unknown>,
  "label" | "sort" | "setSort" | "view" | "setView" | "density" | "setDensity" | "groupBy" | "setGroupBy"
> &
  Partial<Pick<CollectionController<unknown>, "availableViews" | "availableDensities">> & {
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
 * @param variant - Optional Mantine input variant. Defaults to "outline".
 */
export const CollectionFilter: FC<CollectionFilterProps> = ({ label, query, setQuery, variant = "outline" }) => {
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
 * Selects ascending or descending label order and returns to the first batch of results through the controller.
 * @param label - Plural collection label used for the accessible name.
 * @param sort - Current label sort direction.
 * @param setSort - Updates the sort direction; the collection controller returns to the first batch of results.
 * @param sortLabel - Name of the sorted field; defaults to "Label".
 */
export const CollectionSortControl: FC<CollectionSortControlProps> = ({ label, sort, setSort, sortLabel = "Label" }) => (
  <Select
    variant={"outline"}
    label={"Sort by"}
    aria-label={`Sort ${label}`}
    value={sort}
    data={[
      { value: "asc", label: `${sortLabel} A–Z` },
      { value: "desc", label: `${sortLabel} Z–A` },
    ]}
    allowDeselect={false}
    comboboxProps={{ withinPortal: false }}
    onChange={(value) => setSort(value === "desc" ? "desc" : "asc")}
  />
)

/**
 * Switches grid/list presentation. Hides when fewer than two distinct views are available.
 * @param label - Plural collection label used for the accessible group name.
 * @param view - Current effective grid/list view.
 * @param setView - Updates the view without hiding results already revealed.
 * @param availableViews - Allowed views from the controller; defaults to both.
 */
export const CollectionViewControl: FC<CollectionViewControlProps> = ({ label, view, setView, availableViews = ["grid", "list"] }) => {
  if (new Set(availableViews).size < 2) return null
  return (
    <Stack tabIndex={-1} gap={0}>
      <InputLabel>View</InputLabel>
      <ToggleButtons<CollectionView>
        value={view}
        options={[
          {
            label: "Grid",
            value: "grid",
            icon: "table-cells",
          },
          {
            label: "List",
            value: "list",
            icon: "list-ul",
          },
        ]}
        onChange={setView}
        label={"Toggle View"}
        fullWidth
      />
    </Stack>
  )
}

/**
 * Switches item density without hiding results already revealed. Hides when fewer than two distinct densities are available.
 * @param label - Plural collection label used for accessible names.
 * @param density - Current effective item density.
 * @param setDensity - Updates density for both grid and list renderers.
 * @param availableDensities - Allowed densities from the controller; defaults to both.
 */
export const CollectionDensityControl: FC<CollectionDensityControlProps> = ({ label, density, setDensity, availableDensities = ["regular", "compact"] }) => {
  if (new Set(availableDensities).size < 2) return null
  return (
    <Box tabIndex={-1}>
      <Text size={"md"} fw={700} mb={4}>
        Density
      </Text>
      <ToggleButtons<CollectionDensity>
        fullWidth
        value={density}
        options={[
          { value: "regular", label: "Regular" },
          { value: "compact", label: "Compact" },
        ]}
        onChange={setDensity}
        label={`${label} density`}
      />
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
 * @param setDensity - Updates item density without hiding results already revealed.
 * @param groupBy - Current grouping value, or "none".
 * @param groupings - Available grouping values and labels; definitions and membership stay in the controller.
 * @param setGroupBy - Selects a grouping value, or "none" to disable selectable grouping.
 * @param availableViews - Allowed views from the controller; a single choice hides the view control.
 * @param availableDensities - Allowed densities from the controller; a single choice hides the density control.
 * @param views - Whether to show grid/list controls when multiple views are allowed; defaults to true and does not change the current view.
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
  availableViews,
  availableDensities,
  sortLabel,
  sortControl,
}) => {
  const grouping = groupings.length === 1 ? groupings[0] : undefined
  return (
    <Popover position={"bottom-end"} shadow={"md"} width={240} trapFocus returnFocus>
      <Popover.Target>
        <ActionIcon icon={"sliders"} variant={"subtle"} size={"lg"} aria-label={`Display options for ${label}`} tooltip={"Display options"} />
      </Popover.Target>
      <Popover.Dropdown aria-label={`Display options for ${label}`}>
        <Stack gap={"md"} py={"sm"}>
          <Text ff={"heading"} size={"md"} fw={700}>
            Display options
          </Text>
          {sortControl ?? <CollectionSortControl label={label} sort={sort} setSort={setSort} sortLabel={sortLabel} />}
          {views && <CollectionViewControl label={label} view={view} setView={setView} availableViews={availableViews} />}
          <CollectionDensityControl label={label} density={density} setDensity={setDensity} availableDensities={availableDensities} />
          {grouping ? (
            <Stack gap={"xs"}>
              <InputLabel>Group by</InputLabel>
              <Switch
                size={"sm"}
                label={`${grouping.label}`}
                checked={groupBy === grouping.value}
                onChange={(event) => setGroupBy(event.currentTarget.checked ? grouping.value : "none")}
                withThumbIndicator={false}
              />
            </Stack>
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
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}
