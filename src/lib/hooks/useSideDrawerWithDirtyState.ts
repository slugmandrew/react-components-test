import { useSideDrawer } from "./useSideDrawer"
import { SideDrawerLocation, StateSetter, OptionalStateSetter } from "../../global/types"
import { Dispatch, ReactNode, SetStateAction, useCallback, useEffect, useState } from "react"
import { ChangeRequest, useChangeHandling } from "./useChangeHandling"
import { useConfirmModal } from "./useConfirmModal"

type UseSideDrawerWithDirtyStateReturn<T> = {
  sideDrawerWithDirtyState: {
    opened: boolean
    open: () => void
    close: () => void
    toggle: () => void
    isDrawerDirty: boolean
    setIsDrawerDirty: StateSetter<boolean>
  }
  handleChangeEntity: (entity: T) => void
  handleChangeAdditionalState: (additionalState: string | null) => void
  handleChangeRequest: (change: ChangeRequest) => void
  handleCloseSideDrawer: () => void
  discardChangesModal: ReactNode
}

type State<T> = {
  state: T | undefined
  stateSetter: OptionalStateSetter<T>
}

type AdditionalState = {
  additionalState: string | null
  additionalStateSetter: Dispatch<SetStateAction<string | null>>
}

/**
 * Document what the hook is and what it's for here...
 * @param sideDrawerName - The name of the side drawer. This should be identical to the 'name' prop of the SideDrawer component.
 * @param region - The location of the side drawer, where it belongs in the page.
 * @param state - Define with page state & state setter if handling side drawer behaviour with dirty form state & switching between page entities within the page.
 * @param keyProp - The discriminating key within the page state to compare against in the handleChangeEntity function.
 * @param additionalState - Optional. Define with additional state & state setter if your page usages any additional state, where changing it could blow away form changes within the side drawer. (E.G tabs, segmentedControls etc.).
 */
export const useSideDrawerWithDirtyState = <T, K extends keyof T>(
  sideDrawerName: string,
  region: SideDrawerLocation,
  state?: State<T>,
  keyProp?: K | undefined,
  additionalState?: AdditionalState,
): UseSideDrawerWithDirtyStateReturn<T> => {
  const { opened, open, close, toggle } = useSideDrawer(sideDrawerName, region)
  const [isDrawerDirty, setIsDrawerDirty] = useState<boolean>(false)

  // additional helper logic for handling drawer behaviour with dirty forms
  const { requestedChange, handleChangeRequest, confirmChange, cancelChange } = useChangeHandling(isDrawerDirty)
  // convenience hook for packaging up the ConfirmationModal nicely
  const { confirm, confirmModal: discardChangesModal } = useConfirmModal()

  /**
   * Custom function to handle the changing of currently selected entity in the page. Call this function in the component that contains the mapped entity, E.g.
   *      {keyDefinitions.map((keyDef) => <ActionCard onClick={() => handleChangeEntity(keyDef)} />)}
   * @param entity - The data you want to become the newly selected state in the page
   */
  const handleChangeEntity = useCallback(
    (entity: T) => {
      if (state?.state && keyProp && entity[keyProp] !== state?.state[keyProp]) {
        handleChangeRequest(() => {
          state?.stateSetter(entity)
          if (!opened) open()
        })
      } else if (!state?.state) {
        state?.stateSetter(entity)
        if (!opened) open()
      }
    },
    [handleChangeRequest, keyProp, open, opened, state],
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
    (newState: string | null) => {
      if (newState !== additionalState?.additionalState) {
        handleChangeRequest(() => {
          additionalState?.additionalStateSetter(newState)
          state?.stateSetter(undefined)
          close()
        })
      }
    },
    [additionalState, close, handleChangeRequest, state],
  )

  /**
   * Custom close function to handle closing of side drawer when internal form is dirty in onClose/onCancel function calls.
   */
  const handleCloseSideDrawer = useCallback(() => {
    handleChangeRequest(() => {
      state?.stateSetter(undefined)
      setIsDrawerDirty(false)
      close()
    })
  }, [close, handleChangeRequest, state])

  // variables/functions for side drawer control & clarity
  const sideDrawerWithDirtyState = {
    opened: opened,
    open: open,
    close: close,
    toggle: toggle,
    isDrawerDirty: isDrawerDirty,
    setIsDrawerDirty: setIsDrawerDirty,
  }

  return {
    sideDrawerWithDirtyState,
    handleChangeAdditionalState,
    handleChangeRequest,
    handleCloseSideDrawer,
    handleChangeEntity,
    discardChangesModal,
  }
}
