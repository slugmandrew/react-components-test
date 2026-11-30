import { Indicator } from "@mantine/core"
import { useId } from "react"

/**
 * Returns the inline dot for a modified item and the description IDs for its primary surface.
 * @param modified - Whether the item has unsaved changes.
 * @param describedBy - Existing descriptions to retain alongside the unsaved-changes description.
 */
export function useModifiedIndicator(modified?: boolean, describedBy?: string) {
  const id = useId()
  const indicator = modified && (
    <Indicator size={8} color={"green"} position={"middle-center"} aria-hidden={true}>
      <span id={id} hidden>
        Unsaved changes
      </span>
    </Indicator>
  )
  return { indicator, descriptionIds: modified ? [describedBy, id].filter(Boolean).join(" ") : describedBy }
}
