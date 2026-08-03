import React from "react"
import CaretDown from "shared/icons/arrows/caret-down.svg?react"
import ChevronLeft from "shared/icons/arrows/chevron-left.svg?react"
import CircleChecked from "shared/icons/basic/circle-checked.svg?react"
import Snowflake from "shared/icons/various/snowflake.svg?react"
import DownloadIcon from "shared/icons/basic/download.svg?react"
import SearchIcon from "shared/icons/basic/search.svg?react"
import SalesforceLogo from "shared/icons/brands/salesforce.svg?react"
import {
  commissionPeriod,
  commissionRows,
  commissionsSummary,
  currentUser,
  primaryIntegration,
} from "src/mock/data"
import styles from "./CommissionsDashboard.module.scss"

const formatCurrency = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)

export const CommissionsDashboard = () => {
  return (
    <div className={styles.dashboard}>
      <section className={styles.pageHeader}>
        <h1 className={styles.welcome}>
          Welcome, {currentUser.firstName} {currentUser.lastName}!
        </h1>
        <div className={styles.periodControl}>
          <span className={styles.periodLabel}>COMMISSION PERIOD</span>
          <span className={styles.periodDivider} />
          <button type="button" className={styles.periodArrow} aria-label="Previous period">
            <ChevronLeft />
          </button>
          <button type="button" className={styles.periodValue}>
            <span>{commissionPeriod}</span>
            <CaretDown />
          </button>
        </div>
        <div className={styles.filters}>
          <label className={styles.filterSelect}>
            <select defaultValue="all">
              <option value="all">All Teams</option>
            </select>
            <CaretDown className={styles.filterCaret} />
          </label>
          <label className={styles.filterSelect}>
            <select defaultValue="all">
              <option value="all">All Plans</option>
            </select>
            <CaretDown className={styles.filterCaret} />
          </label>
        </div>
      </section>

      <section className={styles.summaryRow}>
        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Total Commissions</h2>
          <div className={styles.cardBody}>
            <div className={styles.metricLabel}>Total Commissions</div>
            <div className={styles.metricBigRow}>
              <span className={styles.dollar}>$</span>
              <span className={styles.bigNumber}>{formatCurrency(commissionsSummary.totalCommissions)}</span>
              <span className={styles.deltaBadge}>
                <span className={styles.deltaTriangle} />
                {commissionsSummary.totalCommissionsDelta.toFixed(1)}%
              </span>
            </div>
            <div className={styles.metricLabel}>Reps with Statements</div>
            <div className={styles.metricValue}>{commissionsSummary.repsWithStatements}</div>
          </div>
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Statement Overview</h2>
          <div className={styles.overviewGrid}>
            <div>
              <div className={styles.metricLabel}>Total</div>
              <div className={styles.metricValue}>{commissionsSummary.statementsTotal}</div>
              <div className={styles.metricLabel}>Frozen</div>
              <div className={styles.metricValue}>{commissionsSummary.statementsFrozen}</div>
            </div>
            <div>
              <div className={styles.metricLabel}>Need Attention</div>
              <a className={styles.needAttentionLink} href="#">
                {commissionsSummary.statementsNeedAttention}
              </a>
            </div>
          </div>
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Integration Health</h2>
          <div className={styles.integrationRow}>
            <SalesforceLogo className={styles.integrationLogo} />
            <span className={styles.integrationName}>{primaryIntegration.name}</span>
          </div>
          <div className={styles.integrationMeta}>
            <CircleChecked className={styles.integrationCheck} />
            <span>{primaryIntegration.lastSyncedAt}</span>
          </div>
          <span className={styles.healthPill}>
            <CircleChecked className={styles.healthPillIcon} />
            Healthy
          </span>
        </article>
      </section>

      <section className={styles.tableSection}>
        <div className={styles.tableCard}>
          <div className={styles.tableToolbar}>
            <h2 className={styles.tableTitle}>Commissions</h2>
            <div className={styles.tableActions}>
              <label className={styles.tableSearch}>
                <input type="search" placeholder="Search by rep or plan name" />
                <SearchIcon />
              </label>
              <button type="button" className={styles.iconOutlineButton} aria-label="Download">
                <DownloadIcon />
              </button>
              <button type="button" className={styles.unfreezeButton}>
                <span>UN-FREEZE</span>
                <Snowflake />
              </button>
            </div>
          </div>

          <table className={styles.commissionsTable}>
            <thead>
              <tr>
                <th className={styles.numCol}>#</th>
                <th>
                  Representative
                  <CaretDown className={styles.sortCaret} />
                </th>
                <th />
                <th className={styles.centerCol}>
                  Commission
                  <CaretDown className={styles.sortCaret} />
                </th>
                <th className={styles.centerCol}>Adjustment</th>
                <th>
                  Finance Status
                  <CaretDown className={styles.sortCaret} />
                </th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((rowIdx) => {
                const row = commissionRows[rowIdx - 1]
                return (
                  <tr key={rowIdx} className={styles.emptyRow}>
                    <td className={styles.numCol}>{rowIdx}</td>
                    <td>{row?.representative ?? ""}</td>
                    <td />
                    <td className={styles.centerCol}>
                      {row ? formatCurrency(row.commission) : ""}
                    </td>
                    <td className={styles.centerCol}>
                      {row ? formatCurrency(row.adjustment) : ""}
                    </td>
                    <td>{row?.financeStatus ?? ""}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {commissionRows.length === 0 && (
            <div className={styles.noRecords}>No records found</div>
          )}
        </div>
      </section>
    </div>
  )
}
