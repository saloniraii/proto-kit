import React from "react"
import { PageShell } from "scenes/shared/PageShell"
import { TableCard } from "scenes/shared/TableCard"
import { DataTable, DataTableColumn } from "scenes/shared/DataTable"
import { MockPlan, plans } from "src/mock/data"
import styles from "./PlansScene.module.scss"

const columns: DataTableColumn<MockPlan>[] = [
  {
    key: "name",
    header: "Plan",
    render: (p) => <a className={styles.link}>{p.name}</a>,
  },
  {
    key: "activeUsers",
    header: "Active Users",
    render: (p) => (p.activeUsers ?? "--"),
  },
]

export const PlansScene = () => (
  <PageShell title="Commission Plans">
    <TableCard
      toolbarTrailing={<button className={styles.kebab} aria-label="More">⋮</button>}
    >
      <DataTable columns={columns} rows={plans} rowKey={(p) => p.id} />
    </TableCard>
  </PageShell>
)
