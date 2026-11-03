import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { MessageBox } from "../MessageBox/MessageBox"
import { Box, ButtonGroup, Select, Popover, Stack, Switch, Text, TextInput, TextInputProps } from "@mantine/core"
import { CollectionController } from "../../hooks/useCollection"
import { ReactElement, ReactNode, useRef } from "react"
import { CollectionView } from "../../utils/collection"
import classes from "./Collection.module.css"

export type ControlProps<T> = { collection: CollectionController<T> }
export type CollectionFilterProps<T> = ControlProps<T> & { variant?: TextInputProps["variant"] }
export type CollectionSortControlProps<T> = ControlProps<T> & { sortLabel?: string }
export type CollectionDisplayOptionsProps<T> = ControlProps<T> & {
  views?: boolean
  sortLabel?: string
  sortControl?: ReactNode
  children?: ReactNode
}

/**
 * Filters a collection using its shared controller, including a clear action.
 * Pass the same page-owned controller to controls and results, wherever they render.
 * @param props.collection - Controller owning the query and the label used for accessible names and placeholder.
 * @param props.variant - Optional Mantine input variant.
 */
export const CollectionFilter = <T,>({ collection, variant }: CollectionFilterProps<T>): ReactElement => {
  return (
    <TextInput
      className={classes.compactFilter}
      variant={variant}
      aria-label={`Filter ${collection.label}`}
      placeholder={`Filter ${collection.label}`}
      value={collection.query}
      onChange={(event) => collection.setQuery(event.currentTarget.value)}
      leftSection={<Icon name="magnifying-glass" />}
      rightSection={
        collection.query ? (
          <ActionIcon icon="xmark" size="md" variant="subtle" aria-label={`Clear ${collection.label} filter`} onClick={() => collection.setQuery("")} />
        ) : undefined
      }
    />
  )
}

/**
 * Selects ascending or descending label order and resets pagination through the controller.
 * @param props.collection - Shared controller supplying the current sort and accessible collection label.
 * @param props.sortLabel - Name of the sorted field; defaults to "Label".
 */
export const CollectionSortControl = <T,>({ collection, sortLabel = "Label" }: CollectionSortControlProps<T>): ReactElement => {
  const props = {
    className: classes.sort,
    classNames: { label: classes.optionLabel },
    label: "Sort by",
    "aria-label": `Sort ${collection.label}`,
    value: collection.sort,
    data: [
      { value: "asc", label: `${sortLabel} A–Z` },
      { value: "desc", label: `${sortLabel} Z–A` },
    ],
  }
  return (
    <Select
      {...props}
      allowDeselect={false}
      comboboxProps={{ withinPortal: false }}
      onChange={(value) => collection.setSort(value === "desc" ? "desc" : "asc")}
    />
  )
}

/**
 * Switches grid/list presentation. The selected button is disabled; focus moves to the
 * containing group after activation so keyboard focus stays within these controls.
 * @param props.collection - Shared controller supplying the view, setter and accessible collection label.
 */
export const CollectionViewControl = <T,>({ collection }: ControlProps<T>): ReactElement => {
  const groupRef = useRef<HTMLDivElement>(null)
  const changeView = (view: CollectionView) => {
    collection.setView(view)
    // The selected button becomes disabled; keep keyboard focus inside the controls.
    groupRef.current?.focus()
  }
  return (
    <Box ref={groupRef} tabIndex={-1}>
      <Text className={classes.optionLabel} size="sm" mb={4}>
        View
      </Text>
      <ButtonGroup aria-label={`${collection.label} view`}>
        <Button
          size="sm"
          variant="outline"
          disabled={collection.view === "grid"}
          leftIcon="table-cells"
          aria-label="Toggle Grid View"
          aria-pressed={collection.view === "grid"}
          onClick={() => changeView("grid")}>
          Grid
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={collection.view === "list"}
          leftIcon="list-ul"
          aria-label="Toggle List View"
          aria-pressed={collection.view === "list"}
          onClick={() => changeView("list")}>
          List
        </Button>
      </ButtonGroup>
    </Box>
  )
}

/**
 * Opens a focus-trapped display-options popover and returns focus to its trigger on close.
 * Presentation state stays in the shared controller. A single grouping becomes a switch;
 * multiple groupings become a selector, and no grouping control appears when none are declared.
 * @param props.collection - Shared controller supplying presentation state, grouping choices and accessible label.
 * @param props.views - Whether to show grid/list controls; defaults to true and does not change the current view.
 * @param props.sortLabel - Sorted field label forwarded to CollectionSortControl; defaults to "Label".
 * @param props.sortControl - Optional replacement for the default sort selector.
 * @param props.children - Additional controls rendered after the built-in options.
 */
export const CollectionDisplayOptions = <T,>({
  collection,
  views = true,
  sortLabel,
  sortControl,
  children,
}: CollectionDisplayOptionsProps<T>): ReactElement => {
  const grouping = collection.groupings.length === 1 ? collection.groupings[0] : undefined
  return (
    <Popover position="bottom-end" shadow="md" width={240} trapFocus returnFocus>
      <Popover.Target>
        <Button leftIcon={"sliders"} variant="subtle" size="md" aria-label={`Display options for ${collection.label}`}>
          Display options
        </Button>
      </Popover.Target>
      <Popover.Dropdown className={classes.displayOptions} aria-label={`Display options for ${collection.label}`}>
        <Stack gap="md">
          <Text size="md" fw={700}>
            Display options
          </Text>
          {sortControl ?? <CollectionSortControl collection={collection} sortLabel={sortLabel} />}
          {views && <CollectionViewControl collection={collection} />}
          {grouping ? (
            <Switch
              label={`Group by ${grouping.label.toLowerCase()}`}
              checked={collection.groupBy === grouping.value}
              onChange={(event) => collection.setGroupBy(event.currentTarget.checked ? grouping.value : "none")}
            />
          ) : collection.groupings.length > 1 ? (
            <Select
              label="Group by"
              classNames={{ label: classes.optionLabel }}
              value={collection.groupBy}
              allowDeselect={false}
              comboboxProps={{ withinPortal: false }}
              onChange={(value) => collection.setGroupBy(value ?? "none")}
              data={[{ value: "none", label: "None" }, ...collection.groupings.map(({ value, label }) => ({ value, label }))]}
            />
          ) : null}
          {children}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}

/**
 * Announces filtered counts and offers a clear action when a nonempty collection has no matches.
 * Renders nothing for an empty or whitespace-only query; the page owns the unfiltered empty state.
 * @param props.collection - Shared controller supplying counts, query, clear action and plural result label.
 */
export const CollectionFeedback = <T,>({ collection }: ControlProps<T>): ReactElement | null => {
  if (!collection.query.trim()) return null
  return (
    <Stack gap="xs">
      <Text size="sm" c="dimmed" role="status" aria-live="polite">
        {collection.count} of {collection.total} {collection.label}
      </Text>
      {collection.total > 0 && collection.count === 0 && (
        <MessageBox title={"No Results Found"}>
          <Stack justify="space-between" gap="md">
            <Text>There are no {collection.label} matching that search term.</Text>
            <Box style={{ flexShrink: 0 }}>
              <Button size="sm" variant="outline" leftIcon="xmark" onClick={() => collection.setQuery("")}>
                Clear filter
              </Button>
            </Box>
          </Stack>
        </MessageBox>
      )}
    </Stack>
  )
}
