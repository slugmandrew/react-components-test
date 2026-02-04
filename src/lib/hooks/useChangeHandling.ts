import { useCallback, useState } from "react"

export type ChangeRequest = () => void

export type UseChangeHandlingReturn = {
  requestedChange: ChangeRequest | null
  handleChangeRequest: (change: ChangeRequest) => void
  confirmChange: () => void
  cancelChange: () => void
}

/**
 * Custom hook for enabling state intercepts when there is a dirty state. Useful for changes such as tab, segment, card changes etc.
 *
 * @param isDirty - A boolean that is used to determine whether the change is intercepted or not.
 *
 * @returns
 * - requestedChange: The currently requested change callback function. This is set when handleChangeRequest is called while isDirty is true.
 * - handleChangeRequest: The function to wrap around any change you want to intercept. Takes in a callback function that will be executed if the change is confirmed or if isDirty is false.
 * - confirmChange: When called, this will execute the callback function passed into handleChangeRequest.
 * - cancelChange: When called, this will throw away the callback function passed into handleChangeRequest.
 */
export const useChangeHandling = (isDirty: boolean): UseChangeHandlingReturn => {
  const [requestedChange, setRequestedChange] = useState<ChangeRequest | null>(null)

  /**
   * @param change - The callback function or 'change' you want to execute. Call this when navigating away from something in the page such as a tab, segment, card etc.
   */
  const handleChangeRequest = useCallback(
    (change: ChangeRequest) => {
      if (isDirty) {
        setRequestedChange(() => change)
      } else {
        change()
      }
    },
    [isDirty, setRequestedChange],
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
