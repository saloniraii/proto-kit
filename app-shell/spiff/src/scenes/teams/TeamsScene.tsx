import React from "react"
import { PageShell } from "scenes/shared/PageShell"
import { TableCard } from "scenes/shared/TableCard"
import { DataTable, DataTableColumn } from "scenes/shared/DataTable"
import ChevronBottom from "shared/icons/arrows/chevron-bottom.svg?react"
import { MockTeam, teams } from "src/mock/data"
import styles from "./TeamsScene.module.scss"

const Chip = ({ label }: { label: string }) => <span className={styles.chip}>{label}</span>

const Chips = ({ items, cap = 1 }: { items: string[]; cap?: number }) => {
  if (items.length === 0) return null
  const shown = items.slice(0, cap)
  const remaining = items.length - shown.length
  return (
    <div className={styles.chipRow}>
      {shown.map((v) => (
        <Chip key={v} label={v} />
      ))}
      {remaining > 0 && <Chip label={`${items.length}+`} />}
    </div>
  )
}

const columns: DataTableColumn<MockTeam>[] = [
  {
    key: "name",
    header: "Team",
    render: (t) => <a className={styles.link}>{t.name}</a>,
  },
  {
    key: "manager",
    header: "Manager",
    render: (t) => <Chips items={t.managers} cap={1} />,
  },
  {
    key: "members",
    header: "Members",
    render: (t) => <Chips items={t.members} cap={2} />,
  },
]

export const TeamsScene = () => (
  <PageShell
    title="Teams"
    actions={
      <button className={styles.primaryButton}>
        Add New Team
        <ChevronBottom className={styles.trailingIcon} />
      </button>
    }
  >
    <TableCard searchPlaceholder="Search team or user name">
      <DataTable columns={columns} rows={teams} rowKey={(t) => t.id} />
    </TableCard>
  </PageShell>
)
