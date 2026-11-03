import { UserCard, UserCardProps } from "../UserCard/UserCard"
import { Avatar, Badge, Text } from "@mantine/core"
import { FC } from "react"
import { CollectionView } from "../../utils/collection"
import { CollectionListRow } from "./CollectionListRow"

export type UserCollectionCardProps = UserCardProps & { view: CollectionView }

/**
 * Presents a user as a UserCard in grid view or an accessible CollectionListRow in list view.
 * List rows retain the UserCard test identifier, avatar, role, groups and action callbacks.
 * @param props - UserCard content, permissions and actions forwarded to the chosen presentation.
 * @param props.view - Grid or list presentation.
 * @param props.username - Primary user label and stable UserCard test identifier.
 * @param props.fullName - Secondary label in list view.
 * @param props.isAdmin - Selects Administrator or Standard user metadata.
 * @param props.groups - Group labels; omitted or empty groups render "No groups" in list view.
 * @param props.avatarUrl - Avatar image URL; list avatars use the username as their alternative text.
 * @param props.onClick - Optional primary action, kept separate from secondary action callbacks.
 * @param props.secondaryActions - Available actions; the caller decides which permissions expose them.
 */
export const UserCollectionCard: FC<UserCollectionCardProps> = ({ view, ...props }) => {
  if (view === "grid") return <UserCard {...props} />
  const { username, fullName, isAdmin, groups = [], avatarUrl, ...cardProps } = props
  return (
    <CollectionListRow
      {...cardProps}
      text={username}
      secondaryText={fullName}
      leading={<Avatar src={avatarUrl} alt={username} size={24} />}
      data-testid={`UserCard-${username}`}
      metadata={
        <>
          <Badge size="sm" variant="light">
            {isAdmin ? "Administrator" : "Standard user"}
          </Badge>
          <Text component="span" size="xs" c="dimmed" truncate title={groups.join(", ")}>
            {groups.length ? groups.join(", ") : "No groups"}
          </Text>
        </>
      }
    />
  )
}
