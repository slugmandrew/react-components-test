import { FC, ReactNode } from "react"
import { SimpleGrid, Text, Tooltip } from "@mantine/core"
import styles from "./FeatureStatus.module.css"
import { IconProps } from "../Icon/Icon"
import { IconGraphic } from "../Icon/IconGraphic"
import { FormpipeIcon } from "../../../global/types"

type FeatureStatusProps = {
  icon: FormpipeIcon | IconProps[]
  enabled: boolean
  label: string
  showLabel?: boolean
}

export const FeatureStatus: FC<FeatureStatusProps> = ({ icon, enabled, label, showLabel = false }) => (
  <div className={styles.wrapper}>
    <Tooltip label={`${label} ${!enabled ? "(disabled)" : ""} `} disabled={showLabel}>
      <span className={styles.icon} data-enabled={enabled} onClick={(e) => e.stopPropagation()}>
        <IconGraphic size={"md"} icon={icon} />
      </span>
    </Tooltip>
    {showLabel && (
      <Text className={styles.text} mod={{ enabled }}>
        {label}
      </Text>
    )}
  </div>
)

export const FeatureStatusGrid: FC<{ children: ReactNode }> = ({ children }) => <SimpleGrid cols={2}>{children}</SimpleGrid>
