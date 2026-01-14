import { useToast } from "../lib/hooks/useToast"
import { FormpipeNotificationVariant } from "../global/types"

/**
 * Simple hook to enable easier triggering of toasts. Uses default message text and generates a unique ID for each toast.
 */
export const useSimpleToast = () => {
  const { toast } = useToast()
  return (title: string, message: string = "Default message text", variant: FormpipeNotificationVariant = "info") => {
    const id = `toast-${message.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}`
    toast({
      id,
      variant: variant,
      title: title,
      message: message,
      timestamp: Date.now(),
    })
  }
}
