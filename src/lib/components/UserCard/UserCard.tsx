import { FC, useId } from "react"
import { Avatar, Badge, Group, Stack, Text, Tooltip } from "@mantine/core"
import classes from "./UserCard.module.css"
import { BaseCard, BaseCardProps } from "../BaseCard/BaseCard"
import { Icon } from "../Icon/Icon"
import { kebabCase } from "../../../utils/strings"

export type UserCardProps = Omit<BaseCardProps, "featured" | "children"> & {
  username: string
  fullName?: string
  isAdmin?: boolean
  groups?: string[]
  avatarUrl?: string
  isDeactivated?: boolean
}

/**
 * UserCard component  is a **flexible card** that displays user information including username, full name, admin status, groups, and avatar.
 * It extends BaseCard and includes features like click handling and secondary actions for delete, clone, etc.
 *
 * @param username - Required username used for the card heading and test identifier.
 * @param fullName - Optional display name, also used to derive avatar initials.
 * @param isAdmin - Show an administrator icon instead of the user icon. Defaults to false.
 * @param groups - Group labels; four or more groups collapse to two badges and a summary. Defaults to an empty array.
 * @param avatarUrl - Optional avatar image URL; otherwise initials are derived from fullName or username.
 * @param isDeactivated Optional. Defaults to false. Deactivated users show a ban icon and tooltip while card interactions remain available.
 */
export const UserCard: FC<UserCardProps> = ({ username, fullName, isAdmin, groups = [], onClick, avatarUrl, isDeactivated = false, ...rest }) => {
  const tooltip = isDeactivated ? "User is deactivated" : undefined
  const name = fullName ?? username
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `user-label-${kebabCase(name)}-${autoId}`
  return (
    <BaseCard key={username} onClick={onClick} classes={classes} aria-labelledby={labelId} {...rest} data-testid={`UserCard-${username}`}>
      <Stack h={"100%"} justify={"space-between"}>
        <Stack align={"stretch"} gap={"sm"}>
          <Group justify={"flex-end"}>
            <Tooltip label={tooltip} disabled={!tooltip}>
              <Icon name={isDeactivated ? "ban" : isAdmin ? "crown" : "user"} aria-label={tooltip} aria-hidden={tooltip ? false : undefined} />
            </Tooltip>
          </Group>
          <Group align={"flex-start"} justify={"center"}>
            <Avatar src={avatarUrl} key={name} name={name} size={100} color={"initials"} allowedInitialsColors={["petroleum", "blue", "brown"]} />
          </Group>
          <Stack gap={"xs"} mah={80}>
            <Stack align={"center"} gap={"sm"}>
              <Text fz={"lg"} fw={"bold"} className={classes.truncate} id={labelId}>
                {username}
              </Text>
              <Text fz={"sm"} className={classes.truncate} mih={30}>
                {fullName}
              </Text>
              <Group gap={"xs"} align={"center"} justify={"center"} wrap="nowrap" className={classes.groups}>
                {groups.length < 4 ? (
                  groups.map((group) => (
                    <Badge color={"blue.5"} key={group}>
                      {group}
                    </Badge>
                  ))
                ) : (
                  <>
                    {groups.slice(0, 2).map((group) => (
                      <Badge color={"blue.5"} key={group}>
                        {group}
                      </Badge>
                    ))}
                    <Tooltip label={`${groups.slice(2).join(", ")}.`} position={"top"} withArrow multiline maw={"18rem"}>
                      <Badge color={"blue.5"} key={`${username}-groups-summary`} style={{ flexShrink: 0 }}>
                        {`${groups.slice(2).length} more`}
                      </Badge>
                    </Tooltip>
                  </>
                )}
              </Group>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </BaseCard>
  )
}
