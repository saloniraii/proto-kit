import React from "react"
import { PageShell } from "scenes/shared/PageShell"
import { TableCard } from "scenes/shared/TableCard"
import { DataTable, DataTableColumn } from "scenes/shared/DataTable"
import { MockQuota, quotas } from "src/mock/data"
import styles from "./QuotasScene.module.scss"

const columns: DataTableColumn<MockQuota>[] = [
  {
    key: "name",
    header: "Quota Name",
    render: (q) => <a className={styles.link}>{q.name}</a>,
  },
  { key: "cadence", header: "Quota Cadence", render: (q) => q.cadence },
  { key: "lastEdited", header: "Last Edited", render: (q) => q.lastEdited },
  { key: "reps", header: "Number of Reps", render: (q) => q.numberOfReps },
  { key: "description", header: "Description", render: (q) => q.description },
]

export const QuotasScene = () => {
  const pageInfo = `1-${quotas.length} of ${quotas.length}`
  return (
    <PageShell
      title="Quotas"
      actions={
        <button className={styles.primaryButton}>
          <span className={styles.plus}>+</span> New Quota
        </button>
      }
    >
      <TableCard
        toolbarTrailing={
          <div className={styles.pager}>
            <button className={styles.pagerBtn} aria-label="Previous">‹</button>
            <button className={styles.pagerBtn} aria-label="Next">›</button>
            <span className={styles.pageInfo}>{pageInfo}</span>
          </div>
        }
      >
        <DataTable columns={columns} rows={quotas} rowKey={(q) => q.id} />
      </TableCard>
    </PageShell>
  )
}
