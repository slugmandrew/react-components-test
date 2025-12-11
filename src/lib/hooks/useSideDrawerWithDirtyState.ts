import { useSideDrawer } from "./useSideDrawer"
import { SideDrawerLocation } from "../../global/types"
import { Dispatch, ReactNode, SetStateAction, useCallback, useEffect, useState } from "react"
import { ChangeRequest, useChangeHandling } from "./useChangeHandling"
import { OptionalStateSetter, StateSetter } from "../../global/types"
import { useConfirmModal } from "./useModal"

type ChangeAssertion = boolean

type UseSideDrawerWithDirtyStateReturn<T, A = undefined> = {
  sideDrawerWithDirtyState: {
    opened: boolean
    open: () => void
    close: () => void
    toggle: () => void
    isDrawerDirty: boolean
    setIsDrawerDirty: StateSetter<boolean>
  }
  handleChangeEntity: (entity: T | undefined, changeAssertion: ChangeAssertion) => void
  handleChangeAdditionalState: (additionalState: A, changeAssertion: ChangeAssertion) => void
  handleChangeRequest: (change: ChangeRequest) => void
  handleCloseSideDrawer: (isActiveOnDelete?: boolean) => void
  discardChangesModal: ReactNode
}

export interface DrawerState<T, A = undefined> {
  state: T | undefined
  stateSetter: OptionalStateSetter<T>
  additionalState?: AdditionalState<A>
}

type AdditionalState<A> = {
  value: A
  setter: Dispatch<SetStateAction<A>>
}

/**
 * @param sideDrawerName - The name of the side drawer. This should be identical to the 'name' prop of the SideDrawer component.
 * @param region - The location of the side drawer, where it belongs in the page.
 * @param state - Define with page state & state setter. Optionally include additionalState if you also need to consider switching between components like Tabs, Segmented Controls etc.
 *
 * @returns An object with the following properties:
 * - 'sideDrawerWithDirtyState': An object containing properties which control the behaviour of the side drawer:
 *    - opened - Whether the drawer is open or not.
 *    - open - Function to open the drawer.
 *    - close - Function to close the drawer.
 *    - toggle - Function to toggle the drawer opened/closed.
 *    - isDrawerDirty - Whether the form inside the drawer is dirty or not.
 *    - setIsDrawerDirty - Function to set isDrawerDirty.
 * - handleChangeEntity - The function to be called in page when switching between entities. E.G. In the onClick handler of an ActionCard component to switch between Key Definitions. Requires one param:
 *    - entity - The entity or data to be the new piece of state. E.G. A Key Definition (Keep) or Security Role (Manage).
 *    - changeAssertion - A boolean value determined by an evaluation in the consuming page. E.G. selectedKeyDef.name !== mappedKeyDef.name
 *    - ifEntityUndefinedCallback - The callback function to be called if entity passed is undefined. E.G. When clicking an 'Add/Create New X' card, such as ArchivePath, TODO: Remove this
 * - handleChangeAdditionalState - The function to be called in page when switching to a different, local view. E.G In the onClick/onChange handler of a Tab / Segmented Control component. Requires one param:
 *    - newState - The string value to be the new piece of additional state. E.G The name of a Tab or Segmented Control.
 *    - changeAssertion - A boolean value determined by an evaluation in the consuming page. E.G. newTab !== selectedTab
 * - handleChangeRequest - The callback function or 'change' you want to execute. Call this when navigating away from something in the page such as a Tab, Segmented Control, Action Card etc.
 *    - NB. This is called inside the 'handleChangeEntity' function and should not be called individually. Only use this if you are not using the 'handleChangeEntity' function and need to define a custom one.
 * - handleCloseSideDrawer - The function to handle closing of side drawer when internal form is dirty. E.G. in the onClose of the side drawer when clicking the 'X' corner button, or in the 'onCancel' when clicking the cancel button in the footer of the drawer. Takes one optional param:
 *    - isActiveOnDelete - Pass this boolean as true when calling the close function from a delete handler/function.
 * - discardChangeModal - The 'Are you sure?' Confirmation Modal to be consumed inside the page. Will render if there is a requestedChange set via the 'handleChangeEntity' function.
 */
export const useSideDrawerWithDirtyState = <T, A>(
  sideDrawerName: string,
  region: SideDrawerLocation,
  state: DrawerState<T, A>,
): UseSideDrawerWithDirtyStateReturn<T, A> => {
  const { opened, open, close, toggle } = useSideDrawer(sideDrawerName, region)
  const [isDrawerDirty, setIsDrawerDirty] = useState<boolean>(false)

  // additional helper logic for handling drawer behaviour with dirty forms
  const { requestedChange, handleChangeRequest, confirmChange, cancelChange } = useChangeHandling(isDrawerDirty)
  // convenience hook for packaging up the ConfirmationModal nicely
  const { confirm, confirmModal: discardChangesModal } = useConfirmModal()

  // if I initialise a store here and add isDrawerDirty to it, requestedChange & handleChangeRequest, that should enable us to use them with the same obj ref and not have to prop drill what we need to forms that are nested several layers down.
  // It also then doesn't change the original implementation of useChangeHandling, ensuring it can still be used as a standalone hook.

  /**
   * Custom function to handle the changing of currently selected entity in the page. Call this function in the component that contains the mapped entity, E.g.
   *      {keyDefinitions.map((keyDef) => <ActionCard onClick={() => handleChangeEntity(keyDef)} />)}
   * @param entity - The data you want to become the newly selected state in the page
   */
  // TODO: ifEntityUndefinedCallback param left in here temporarily as a reminder of this implementation path while developing.
  // TODO: Moving forward without it for now for simplicity
  const handleChangeEntity = useCallback(
    (entity: T | undefined, changeAssertion: boolean, ifEntityUndefinedCallback?: () => void) => {
      if (changeAssertion) {
        handleChangeRequest(() => {
          state?.stateSetter(entity)
          // TODO: optional additional logic here? Ability to execute this might eliminate the need to return handleChangeRequest and have user define a custom handleChangeEntity func?
          // That said, passing that additional logic in as a separate param might make things more confusing than just having it flow more naturally/readable in a custom defined func.
          if (!opened) open()
        })
      } else if (!state?.state) {
        state?.stateSetter(entity)
        if (!opened) open()
      }
    },
    [handleChangeRequest, open, opened, state],
  )

  useEffect(() => {
    if (requestedChange) {
      confirm("You have unsaved changes to a key definition. Please either save them or click Confirm to discard them.", confirmChange, cancelChange)
    }
  }, [cancelChange, confirm, confirmChange, requestedChange])

  /**
   * Custom function to handle the changing of any additional state in the page that could blow away form changes. (E.G tabs)
   */
  const handleChangeAdditionalState = useCallback(
    (newState: A, changeAssertion: boolean) => {
      if (changeAssertion) {
        handleChangeRequest(() => {
          state.additionalState?.setter(newState)
          state?.stateSetter(undefined)
          close()
        })
      }
    },
    [close, handleChangeRequest, state],
  )

  /**
   * Custom close function to handle closing of side drawer when internal form is dirty in onClose/onCancel function calls.
   */
  const handleCloseSideDrawer = useCallback(
    (isActiveOnDelete?: boolean) => {
      const resetAndClose = () => {
        close()
        state?.stateSetter(undefined)
        setIsDrawerDirty(false)
      }
      if (isActiveOnDelete) {
        resetAndClose()
      } else {
        handleChangeRequest(resetAndClose)
      }
    },
    [close, handleChangeRequest, state],
  )

  /**
   * Variables/functions for side drawer control & clarity
   */
  const sideDrawerWithDirtyState = {
    opened: opened,
    open: open,
    close: close,
    toggle: toggle,
    isDrawerDirty: isDrawerDirty,
    setIsDrawerDirty: setIsDrawerDirty,
  }

  const changeRequest = {
    handleChangeRequest: handleChangeRequest,
  }

  return {
    sideDrawerWithDirtyState,
    handleChangeEntity,
    handleChangeAdditionalState,
    handleChangeRequest,
    handleCloseSideDrawer,
    discardChangesModal,
  }
}
