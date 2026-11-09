import { FC, useId } from "react"
import { Avatar, Badge, Box, Group, OverflowList, Stack, Text, Tooltip } from "@mantine/core"
import classes from "./UserCard.module.css"
import { BaseItem, BaseItemProps } from "../BaseItem/BaseItem"
import { Icon } from "../Icon/Icon"
import { kebabCase } from "../../../utils/strings"
import { FormpipeMenuItem } from "../../../global/types"
import { SecondaryActions } from "components/SecondaryActions/SecondaryActions"

export type UserCardProps = Omit<BaseItemProps, "type" | "children"> & {
  username: string
  fullName?: string
  isAdmin?: boolean
  groups?: string[]
  avatarUrl?: string
  isDeactivated?: boolean
  secondaryActions?: FormpipeMenuItem[]
}

/**
 * UserCard component  is a **flexible card** that displays user information including username, full name, admin status, groups, and avatar.
 * It extends BaseCard and includes features like click handling and secondary actions for delete, clone, etc.
 *
 * @param username - Required username used for the card heading and test identifier.
 * @param fullName - Optional display name, also used to derive avatar initials.
 * @param isAdmin - Show an administrator icon instead of the user icon. Defaults to false.
 * @param groups - Group labels displayed on one row; labels that do not fit collapse into an x more summary. Defaults to an empty array.
 * @param onClick
 * @param avatarUrl - Optional avatar image URL; otherwise initials are derived from fullName or username.
 * @param isDeactivated Optional. Defaults to false. Deactivated users show a ban icon and tooltip while card interactions remain available.
 * @param secondaryActions
 * @param rest
 */
export const UserCard: FC<UserCardProps> = ({
  username,
  fullName,
  isAdmin,
  groups = [],
  onClick,
  avatarUrl,
  isDeactivated = false,
  secondaryActions,
  ...rest
}) => {
  const tooltip = isDeactivated ? "User is deactivated" : undefined
  const name = fullName ?? username
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `user-label-${kebabCase(name)}-${autoId}`
  return (
    <BaseItem type={"card"} key={username} onClick={onClick} classes={classes} aria-labelledby={labelId} {...rest} data-testid={`UserCard-${username}`}>
      <Stack h={"100%"} justify={"space-between"} p={"md"}>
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
              <OverflowList
                data={groups}
                maxRows={1}
                gap="xs"
                className={classes.groups}
                renderItem={(group) => (
                  <Badge color="petroleum" key={group}>
                    {group}
                  </Badge>
                )}
                renderOverflow={(hiddenGroups) => (
                  <Box display="flex">
                    <Tooltip label={`${hiddenGroups.join(", ")}.`} position="top" withArrow multiline maw="18rem">
                      <Badge color="petroleum">{hiddenGroups.length} more</Badge>
                    </Tooltip>
                  </Box>
                )}
              />
            </Stack>
          </Stack>
        </Stack>
        <Group className={classes.secondaryActions} justify="flex-end">
          {secondaryActions && <SecondaryActions items={secondaryActions} />}
        </Group>
      </Stack>
    </BaseItem>
  )
}
