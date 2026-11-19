import { SimpleGrid, Text, Tooltip } from "@mantine/core"
import { IconGraphic } from "components/Icon/IconGraphic"
import { FC, ReactNode } from "react"
import styles from "./FeatureStatus.module.css"
import { IconProps } from "components/Icon/Icon"
import { FormpipeIcon } from "../../../global/types"

type FeatureStatusProps = {
  icon: FormpipeIcon | IconProps[]
  enabled: boolean
  label: string
  showLabel?: boolean
}

export const FeatureStatus: FC<FeatureStatusProps> = ({ icon, enabled, label, showLabel = false }) => (
  <div className={styles.wrapper}>
    <Tooltip label={`${label}: (${enabled ? "enabled" : "disabled"})`} disabled={showLabel}>
      <span className={styles.icon} data-enabled={enabled}>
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
