import { useCallback, useState } from "react"

export type ChangeRequest = () => void

export type UseChangeHandlingReturn = {
  requestedChange: ChangeRequest | null
  handleChangeRequest: (change: ChangeRequest) => void
  confirmChange: () => void
  cancelChange: () => void
}

export const useChangeHandling = (isDrawerDirty: boolean): UseChangeHandlingReturn => {
  const [requestedChange, setRequestedChange] = useState<ChangeRequest | null>(null)

  /**
   * @param change - The callback function or 'change' you want to execute. Call this when navigating away from something in the page such as a tab, segment, card etc.
   */
  const handleChangeRequest = useCallback(
    (change: ChangeRequest) => {
      if (isDrawerDirty) {
        setRequestedChange(() => change)
      } else {
        change()
      }
    },
    [isDrawerDirty, setRequestedChange],
  )

  /**
   * The function called in the onConfirm of the 'Are you sure?' Confirmation Modal. Will execute the callback function initially passed into handleChangeRequest.
   */
  const confirmChange = useCallback(() => {
    if (requestedChange) {
      requestedChange()
      setRequestedChange(null)
    }
  }, [requestedChange])

  /**
   * The function called in the onCancel of the 'Are you sure?' Confirmation Modal. Will throw away the callback function initially passed into handleChangeRequest.
   */
  const cancelChange = useCallback(() => {
    setRequestedChange(null)
  }, [setRequestedChange])

  return { requestedChange, handleChangeRequest, confirmChange, cancelChange }
}
