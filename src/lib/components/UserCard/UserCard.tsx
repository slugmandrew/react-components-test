import { FC, useId } from "react"
import { Avatar, Badge, Box, OverflowList, Stack, Text, Tooltip } from "@mantine/core"
import { BaseItemProps } from "../BaseItem/BaseItem"
import { kebabCase } from "../../../utils/strings"
import { FormpipeMenuItem } from "../../../global/types"
import { ActionCard, ActionCardProps, CollectionDensity, ItemStatGroup, ListItem, ListItemProps } from "../../main"

export type UserCardProps = Omit<BaseItemProps, "type" | "children"> & {
  username: string
  fullName?: string
  isAdmin?: boolean
  groups?: string[]
  avatarUrl?: string
  isDeactivated?: boolean
  secondaryActions?: FormpipeMenuItem[]
  density?: CollectionDensity
  type?: "card" | "item"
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
  density = "compact",
  type = "card",
  ...rest
}) => {
  const tooltip = isDeactivated ? "User is deactivated" : undefined
  const name = fullName ?? username
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `user-label-${kebabCase(name)}-${autoId}`

  const avatar = (
    <Avatar
      src={avatarUrl}
      key={name}
      name={name}
      size={type === "card" ? 60 : density === "compact" ? 32 : 48}
      color={"initials"}
      allowedInitialsColors={["petroleum", "blue", "brown"]}
    />
  )

  const groupSummary = (
    <ItemStatGroup icon={"users"}>
      {groups.length ? (
        <OverflowList
          data={groups}
          maxRows={1}
          renderItem={(group) => <Badge key={group}>{group}</Badge>}
          renderOverflow={(hiddenGroups) => (
            <Box display="flex">
              <Tooltip label={`${hiddenGroups.join(", ")}.`} position="top" withArrow multiline maw="18rem">
                <Badge>{hiddenGroups.length} more</Badge>
              </Tooltip>
            </Box>
          )}
        />
      ) : (
        <Text size={"sm"} c={"dimmed"}>
          No groups
        </Text>
      )}
    </ItemStatGroup>
  )

  const itemProps: (ActionCardProps | ListItemProps) & { "data-testid": string } = {
    density,
    itemText: username,
    icon: avatar,
    cornerIcon: isDeactivated ? "ban" : isAdmin ? "crown" : "user",
    tooltip,
    onClick,
    details: (
      <Stack py={"md"} gap={"md"} justify={"flex-start"}>
        {groupSummary}
      </Stack>
    ),
    summary: groupSummary,
    "aria-labelledby": labelId,
    "data-testid": `UserCard-${username}`,
    ...rest,
  }

  return type === "card" ? <ActionCard {...itemProps} /> : <ListItem {...itemProps} />
}
