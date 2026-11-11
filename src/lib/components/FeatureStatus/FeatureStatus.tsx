import { SimpleGrid, Text } from "@mantine/core"
import { IconGraphic } from "components/Icon/IconGraphic"
import { FC, ReactNode } from "react"
import styles from "./FeatureStatus.module.css"

export const FeatureStatus: FC<{ enabled: boolean; label: string }> = ({ enabled, label }) => (
  <div className={styles.wrapper}>
    <span className={styles.icon} data-enabled={enabled}>
      <IconGraphic size={"md"} icon={enabled ? "check" : "ban"} />
    </span>
    <Text className={styles.text} mod={{ enabled }}>
      {label}
    </Text>
  </div>
)

export const FeatureStatusGrid: FC<{ children: ReactNode }> = ({ children }) => <SimpleGrid cols={2}>{children}</SimpleGrid>
