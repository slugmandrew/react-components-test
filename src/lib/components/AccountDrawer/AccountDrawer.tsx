import { FC, ReactNode } from "react"
import { Group, Stack, Text } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import { SectionHeading } from "../SectionHeading/SectionHeading"
import { SideDrawer } from "../SideDrawer/SideDrawer"
import { useSideDrawer } from "../../hooks/useSideDrawer"

export type AccountDrawerProps = {
  name?: string
  title?: string
  username: string
  version?: string
  details?: ReactNode
  children?: ReactNode
  onSignOut: () => void
  signingOut?: boolean
  error?: string
  onChangePassword?: () => void
}

/**
 * Account trigger and top drawer using the existing side-drawer components.
 * Applications own authentication, sign-out state and password flows.
 *
 * @param name Unique drawer name used by the global store. Defaults to account-info.
 * @param title Drawer title and trigger label. Defaults to Account Info.
 * @param username Display name of the signed-in user.
 * @param version Optional application version.
 * @param details Optional additional session information.
 * @param children Optional documentation, legal links or other account sections.
 * @param onSignOut Callback invoked when the user requests sign-out.
 * @param signingOut Whether sign-out is pending. Disables account actions.
 * @param error Optional sign-out error displayed in the open drawer.
 * @param onChangePassword Optional callback for opening the application's password-change flow.
 */
export const AccountDrawer: FC<AccountDrawerProps> = ({
  name = "account-info",
  title = "Account Info",
  username,
  version,
  details,
  children,
  onSignOut,
  signingOut = false,
  error,
  onChangePassword,
}) => {
  const { opened, toggle } = useSideDrawer(name, "top")

  return (
    <>
      <ActionIcon variant={"subtle"} aria-label={`Open ${title}`} aria-expanded={opened} tooltip={"Account"} icon={"user"} onClick={toggle} />
      <SideDrawer
        name={name}
        title={title}
        location={"top"}
        headerContent={
          <Button size={"xs"} onClick={onSignOut} loading={signingOut} disabled={signingOut}>
            Sign out
          </Button>
        }>
        <Stack data-testid={"AccountDrawer"}>
          {error && <Text role={"alert"}>{error}</Text>}
          <SectionHeading>Session details</SectionHeading>
          <Text>
            Logged in as: <span data-testid={"AccountDrawer-Username"}>{username}</span>
          </Text>
          {version && <Text>Version: {version}</Text>}
          {details}
          {onChangePassword && (
            <Group>
              <Button variant={"outline"} leftIcon={"lock-keyhole"} onClick={onChangePassword} disabled={signingOut}>
                Change Password
              </Button>
            </Group>
          )}
          {children}
        </Stack>
      </SideDrawer>
    </>
  )
}
