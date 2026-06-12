export const useHandleEscapeKeyClose = (onClose: (() => void | undefined) | undefined, close: () => void) => {
  const activeElement = document.activeElement as HTMLElement | null
  const popupIsOpen = activeElement?.hasAttribute("data-expanded")

  if (popupIsOpen) {
    return
  }

  onClose ? onClose() : close()
}
