import {
  NotificationData,
  notifications, notificationsStore, useNotifications
} from "@mantine/notifications"
import { Progress, Stack, Text } from "@mantine/core"
import { FormpipeNotification, FormpipeNotificationVariant } from "../../global/types"
import { Icon } from "../components/Icon/Icon"
import { useNotificationStorage } from "./useNotificationStorage"


/**
 * Hook to show a basic toast notification at the top of the screen.
 *
 * For anything more complex you can call Mantine directly.
 */
const useToast = () => {
  // Mantine notifications state, that contains any currently showing notifications, and any in the queue.
  const notificationsState = useNotifications()
  // Local storage for notifications. We add any non-temporary notifications to this storage so they can be viewed later.
  const [notificationStorage, setNotificationStorage] = useNotificationStorage()

  console.log("Notifications State =", notificationsStore.getState().notifications)

  /**
   * Function to show a toast notification.
   *
   * Notifications can be in a loading state, show progress, and have different categories.
   * If a notification is for an error, or still in some kind of loading state, it will not auto-close.
   *
   * @param id Unique ID of the notification. We always require an ID to prevent duplicates and allow for updates.
   * @param category Determines the icon and styling by setting the variant. Possible values: "info", "success", "error".
   * @param message The message to display in the notification, either a string or an array of strings to be shown on separate lines.
   * @param title Title of the notification. If not provided, we use a default based on the category.
   * @param loading Whether the notification should show a loading spinner.
   * @param progress The progress of the notification, as a percentage. If provided, we show a progress bar.
   */
  function toast({ id, variant, message, title, loading, progress, timestamp }: FormpipeNotification): void {
    // If we didn't receive a title, just use a simple default
    const finalTitle = title ?? variant.charAt(0).toUpperCase() + variant.slice(1)

    // Check if a notification with the same ID already exists
    const notificationCurrentlyShowing = notificationsStore.getState().notifications.find((nfn) => nfn.id === id)
    // const notificationCurrentlyShowing = notificationsState.notifications.find((nfn) => nfn.id === id) -> Believe this doesn't currently work as it's using stale state to try and locate notifications and on subsequent calls of the hook, notification state hasn't been updated
    const notificationExistsInStorage = notificationStorage.find((nfn) => nfn.id === id)

    // console.log("Notifications Array = ", notificationsState.notifications)
    console.log("Notification Currently Showing", notificationCurrentlyShowing)
    // console.log("Notification Exists in Storage", notificationExistsInStorage)

    const data: FormpipeNotification = {
      id,
      title: finalTitle,
      message,
      variant,
      loading,
      timestamp,
    }

    // Does the notification need to be updated in the future?
    // If showing a loading state or the progress bar is not yet at 100%, we won't auto-close because we are going to update at some point
    const needsUpdateInFuture = loading || (progress && progress !== 100)

    console.log("Needs update in future", needsUpdateInFuture)

    /**
     * Add the notification to the stored notifications in local storage, but only if it isn't a temporary state.
     * If a notification with the id already exists, we replace it, otherwise we add it.
     */
    if (!needsUpdateInFuture) {
      if (notificationExistsInStorage) {
        setNotificationStorage(notificationStorage.map((nfn) => (nfn.id === id ? data : nfn)))
      } else {
        setNotificationStorage([...notificationStorage, data])
      }
    }

    // Now proceed to showing the notification...

    // If we received a progress value, we need to update the content to include a progress bar...
    const content = progress ? (
      <Stack gap={"xs"}>
        <Text fz={"sm"}>{message}</Text>
        <Progress value={progress} variant={variant} />
      </Stack>
    ) : // ...no progress value, just show the message...
    typeof message === "string" ? (
      message
    ) : (
      // ...unless it's a string array, in which case we show each line separately.
      <Stack gap={"xs"}>
        {message.map((line) => (
          <Text key={line} fz={"sm"}>
            {line}
          </Text>
        ))}
      </Stack>
    )

    // Construct the options object
    const options: NotificationData = {
      ...data,
      message: content,
      // if we need an update in the future, or it's an error, don't auto-close, otherwise close fairly quickly
      autoClose: needsUpdateInFuture || variant === "error" ? false : 3000,
      icon: <Icon name={iconName(variant)} />,
    }

    // Update or show based on presence of existing notification with same ID
    notificationCurrentlyShowing ? notifications.update(options) && console.log("Update") : notifications.show(options) && console.log("Show") // This is currently always evaluating to false and running notifications.show as notificationCurrentlyShowing is returning undefined.

  }

  return { toast }
}

// Determine the icon based on the category of the notification
function iconName(variant: FormpipeNotificationVariant) {
  return variant === "error" ? "triangle-exclamation" : variant === "success" ? "check" : "circle-info"
}

export { useToast, iconName }


