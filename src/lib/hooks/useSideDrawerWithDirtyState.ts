import { useSideDrawer } from "./useSideDrawer"
import { SideDrawerLocation } from "../../global/types"
import { ReactNode, useCallback, useEffect, useState } from "react"
import { ChangeRequest, useChangeHandling } from "./useChangeHandling"
import { StateSetter } from "../../global/types"
import { useConfirmModal } from "./useModal"

type UseSideDrawerWithDirtyStateReturn = {
  opened: boolean
  open: (reset?: boolean) => void
  close: (reset?: boolean) => void
  isDrawerDirty: boolean
  setIsDrawerDirty: StateSetter<boolean>
  handleChangeRequest: (change: ChangeRequest, checkForDirty?: boolean) => void
  discardChangesModal: ReactNode
}

/**
 * Custom hook that expands on useSideDrawer to include dirty state handling for forms within the side drawer.
 *
 * @param sideDrawerName The name of the side panel.
 * @param region The region of the side panel. Can be "header", "left", or "right".
 *
 * @returns An object with the following properties:
 * - opened - Whether the drawer is open or not.
 * - open - Function to open the drawer. Takes one optional param:
 *    - reset - Boolean to reset the isDrawerDirty state to false when opening.
 * - close - Function to close the drawer. Takes one optional param:
 *    - reset - Boolean to reset the isDrawerDirty state to false when closing.
 * - isDrawerDirty - Whether the form inside the drawer is dirty or not.
 * - setIsDrawerDirty - Function to set isDrawerDirty.
 * - handleChangeRequest - Taken from the useChangeHandling hook, this function takes a callback or 'change' you want to execute. Call this when navigating away from something in the page such as a Tab, Segmented Control, Action Card etc.
 * - discardChangesModal - The 'Are you sure?' Confirmation Modal to be consumed inside the page. Will render if there is a requestedChange set via the 'handleChangeEntity' function.
 */
export const useSideDrawerWithDirtyState = (sideDrawerName: string, region: SideDrawerLocation): UseSideDrawerWithDirtyStateReturn => {
  const { opened, open: openSideDrawer, close: closeSideDrawer } = useSideDrawer(sideDrawerName, region)
  const [isDrawerDirty, setIsDrawerDirty] = useState<boolean>(false)

  // additional helper logic for handling drawer behaviour with dirty forms
  const { requestedChange, handleChangeRequest, confirmChange, cancelChange } = useChangeHandling(isDrawerDirty)
  // convenience hook for packaging up the ConfirmationModal nicely
  const { confirm, confirmModal: discardChangesModal } = useConfirmModal()

  const open = useCallback(
    (reset?: boolean) => {
      if (reset) setIsDrawerDirty(false)
      openSideDrawer()
    },
    [openSideDrawer, setIsDrawerDirty],
  )

  const close = useCallback(
    (reset?: boolean) => {
      if (reset) setIsDrawerDirty(false)
      closeSideDrawer()
    },
    [closeSideDrawer, setIsDrawerDirty],
  )

  useEffect(() => {
    if (requestedChange) {
      confirm("You have unsaved changes. Please save them or click Confirm to discard them.", confirmChange, cancelChange)
    }
  }, [cancelChange, confirm, confirmChange, requestedChange])

  return {
    opened,
    open,
    close,
    isDrawerDirty: isDrawerDirty,
    setIsDrawerDirty: setIsDrawerDirty,
    handleChangeRequest,
    discardChangesModal,
  }
}
