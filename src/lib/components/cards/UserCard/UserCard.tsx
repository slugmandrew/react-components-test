import React, { FC, useId } from "react"
import { Avatar, Badge, Group, Stack, Text, Tooltip } from "@mantine/core"
import classes from "./UserCard.module.css"
import { CardBase, CardBaseProps } from "lib/components/cards/CardBase/CardBase"
import { Icon } from "../../Icon/Icon"
import { kebabCase } from "../../../../utils/strings"

export type UserCardProps = Omit<CardBaseProps, "featured"> & {
  username: string
  fullName?: string
  isAdmin?: boolean
  groups: string[]
  avatarUrl?: string
}

/**
 * UserCard component that displays user information including username, full name, admin status, groups, and avatar.
 * It extends CardBase and includes features like click handling and secondary actions for delete, clone, etc.
 *
 * @param username The username of the user (required).
 * @param fullName The full name of the user (optional).
 * @param isAdmin Boolean indicating if the user has admin privileges (optional).
 * @param groups An array of group names the user belongs to (required).
 * @param onClick Optional. The function to call when the card is clicked.
 * @param avatarUrl Optional. The URL of the user's avatar image.
 * @param rest Any other props to pass to the underlying CardBase component from CardBase.
 */
export const UserCard: FC<UserCardProps> = ({ username, fullName, isAdmin, groups, onClick, avatarUrl, ...rest }) => {
  const name = fullName ?? username
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `user-label-${kebabCase(name)}-${autoId}`
  return (
    <CardBase key={username} onClick={onClick} classes={classes} aria-labelledby={labelId} {...rest}>
      <Stack h={"100%"} justify={"space-between"}>
        <Stack align={"stretch"} gap={"sm"}>
          <Group justify={"flex-end"}>
            <Icon name={isAdmin ? "crown" : "user"} />
          </Group>
          <Group align={"flex-start"} justify={"center"}>
            <Avatar
              src={avatarUrl}
              key={name}
              name={name}
              size={100}
              color={"initials"}
              allowedInitialsColors={["primary", "secondary", "navy", "cyan", "blue", "red"]}
            />
          </Group>
          <Stack gap={"xs"} mah={80}>
            <Stack align={"center"} gap={"sm"}>
              <Text fz={"lg"} fw={"bold"} className={classes.truncate} id={labelId}>
                {username}
              </Text>
              <Text fz={"sm"} className={classes.truncate}>
                {fullName ?? "-"}
              </Text>
              <Group gap={"xs"} align={"center"} justify={"center"} h={70}>
                {groups.length < 4 ? (
                  groups.map((group) => (
                    <Badge color={"blue"} key={group}>
                      {group}
                    </Badge>
                  ))
                ) : (
                  <Tooltip label={`Member of: ${groups.join(", ")}.`} position={"top"} withArrow multiline maw={"18rem"}>
                    <Badge color={"blue"} key={`${username}-groups-summary`}>
                      {`${groups.length} groups`}
                    </Badge>
                  </Tooltip>
                )}
              </Group>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </CardBase>
  )
}
