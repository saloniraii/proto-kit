import React from "react"
import { PageShell } from "scenes/shared/PageShell"
import { TableCard } from "scenes/shared/TableCard"
import { DataTable, DataTableColumn } from "scenes/shared/DataTable"
import { MockDocumentTemplate, documentTemplates } from "src/mock/data"
import styles from "./DocumentsScene.module.scss"

const statusClass: Record<MockDocumentTemplate["status"], string> = {
  Draft: styles.pillDraft,
  Published: styles.pillPublished,
}

const columns: DataTableColumn<MockDocumentTemplate>[] = [
  { key: "index", header: "#", render: (d) => d.index },
  {
    key: "name",
    header: <span>Document Name ↓</span>,
    render: (d) => <a className={styles.link}>{d.name}</a>,
  },
  { key: "completed", header: "Completed", render: (d) => d.completed },
  { key: "awaiting", header: "Awaiting", render: (d) => d.awaiting },
  { key: "createdAt", header: "Created", render: (d) => d.createdAt },
  {
    key: "status",
    header: "Status",
    render: (d) => <span className={statusClass[d.status]}>{d.status}</span>,
  },
  { key: "updatedBy", header: "Updated By", render: (d) => d.updatedBy },
  { key: "updatedAt", header: "Updated At", render: (d) => d.updatedAt },
]

export const DocumentsScene = () => (
  <PageShell
    title="Documents"
    narrow
    actions={
      <button className={styles.primaryButton}>
        <span className={styles.plus}>+</span> New Template
      </button>
    }
    headerBelow={
      <div className={styles.tabs} role="tablist">
        <button className={`${styles.tab} ${styles.tabActive}`}>Templates</button>
        <button className={styles.tab}>Approval Requests</button>
        <button className={styles.tab}>Merge Fields</button>
      </div>
    }
  >
    <TableCard
      toolbarLeading={
        <div className={styles.filterGroup}>
          <button className={`${styles.filterBtn} ${styles.filterActive}`}>Active</button>
          <button className={styles.filterBtn}>Archived</button>
        </div>
      }
    >
      <DataTable
        columns={columns}
        rows={documentTemplates}
        rowKey={(d) => d.id}
      />
      <div className={styles.footer}>2 of 3 Shown</div>
    </TableCard>
  </PageShell>
)
