import React from "react"
import * as TabsPrimitives from "@radix-ui/react-tabs"
import classnames from "classnames"
import styles from "./Tabs.module.scss"

export const Tabs = (props: TabsPrimitives.TabsProps) => <TabsPrimitives.Root {...props} />

type TabContentProps = TabsPrimitives.TabsContentProps & {
  isFirstTab?: boolean
}

Tabs.Content = ({ className, isFirstTab = false, ...props }: TabContentProps) => {
  const contentStyles = classnames(styles.tabContent, isFirstTab && styles.firstTab, className)
  return <TabsPrimitives.Content className={contentStyles} {...props} />
}

Tabs.Separator = () => <div className={styles.separator} />

Tabs.Tab = ({
  className,
  label,
  ...props
}: TabsPrimitives.TabsTriggerProps & { label?: React.ReactNode }) => (
  <TabsPrimitives.Trigger
    className={classnames(styles.tabTrigger, className)}
    data-cy="tab"
    {...props}
  >
    {label}
  </TabsPrimitives.Trigger>
)

Tabs.TabList = ({ className, ...props }: TabsPrimitives.TabsListProps) => (
  <TabsPrimitives.List
    className={classnames(styles.tabs, className)}
    data-cy="tabs-list"
    {...props}
  />
)
