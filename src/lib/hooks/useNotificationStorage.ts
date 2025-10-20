import { useLocalStorage } from "@mantine/hooks"
import { FormpipeNotification } from "../../global/types"

/**
 * Hook to store notifications in local storage.
 */
export const useNotificationStorage = () => {
  return useLocalStorage<FormpipeNotification[]>({
    key: "formpipe-notifications",
    defaultValue: [],
  })
}
