import { NotificationData, notifications, useNotifications } from "@mantine/notifications"
import { FormpipeIcon, FormpipeNotificationCategory } from "../../global/types"
import { Icon } from "../components/Icon/Icon"
import { Progress, Stack, Text } from "@mantine/core"

/**
 * Hook to show a basic toast notification at the top right of the screen.
 *
 * For anything more complex you can call Mantine directly.
 */
const useToast = () => {
  // Get the notifications store, so we can check for existing notifications
  const notificationsStore = useNotifications()

  /**
   * Function to show a toast notification.
   *
   * Notifications can be in a loading state, show progress, and have different categories.
   * If a notification is still in some kind of loading state, it will not auto-close.
   *
   * @param id Unique ID of the notification. We always require an ID to prevent duplicates and allow for updates.
   * @param category Determines the icon and styling by setting the variant. Possible values: "info", "success", "error".
   * @param message The message to display in the notification.
   * @param title Title of the notification. If not provided, we use a default based on the category.
   * @param loading Whether the notification should show a loading spinner.
   * @param progress The progress of the notification, as a percentage. If provided, we show a progress bar.
   */
  function toast(id: string, category: FormpipeNotificationCategory, message: string, title?: string, loading?: boolean, progress?: number): void {
    // If we didn't receive a title, just use a simple default
    const finalTitle = title ?? category.charAt(0).toUpperCase() + category.slice(1)

    // Determine the icon based on the category of error
    const iconName: FormpipeIcon = category === "error" ? "message-exclamation" : category === "success" ? "message-check" : "message-dots"

    // If we received a progress value, we need to update the content to include a progress bar ...
    const content = progress ? (
      <Stack gap={"xs"}>
        <Text fz={"sm"}>{message}</Text>
        <Progress value={progress} variant={"info"} />
      </Stack>
    ) : (
      // ... no progress value, just show the message
      message
    )

    // Check if a notification with the same ID already exists
    const notificationExists = notificationsStore.notifications.find((notification) => notification.id === id)

    // Does the notification need to be updated in the future?
    // If showing a loading state or the progress bar is not yet at 100%, we won't auto-close because we are going to update at some point
    const needsUpdateInFuture = loading || !(progress === 100)

    // Construct the options object
    const options: NotificationData = {
      id,
      title: finalTitle,
      message: content,
      variant: category,
      loading,
      autoClose: needsUpdateInFuture ? false : 5000,
      icon: <Icon name={iconName} />,
    }

    // update or show based on presence of existing notification with same ID
    notificationExists ? notifications.update(options) : notifications.show(options)
  }

  return { toast }
}

export { useToast }
