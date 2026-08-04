import React, { useState } from "react"
import { BootstrapTable } from "react-bootstrap-table"
import { IconButton } from "design_system/IconButton"
import DownloadIcon from "shared/icons/basic/download.svg?react"
import { useTranslation } from "src/i18n"

type TableExportButtonProps = {
  refetch?: (variables: any) => any
  tableRef?: React.RefObject<BootstrapTable>
}

// This allows for an export function on a react-bootstrap-table instance.
// For standard tables, the table reference should be passed in.
// For infinite scroll tables, the `refetch` function returned
// on the original query should be passed in. When this is present,
// it will call the query with no `first` argument so all records are returned.
// Any search and sort values will be maintained and honored in the export.

export const TableExportButton = ({ tableRef, refetch }: TableExportButtonProps) => {
  return <TableManualExportButton refetch={refetch} tableRef={tableRef} />
}

type TableManualExportButtonProps = {
  onExport?: () => {}
  refetch?: (variables: any) => any
  tableRef?: React.RefObject<BootstrapTable>
}
/**
 * Refactored internal button to be used with react-bootstrap-table-next
 */
export const TableManualExportButton = ({
  onExport,
  tableRef,
  refetch,
}: TableManualExportButtonProps) => {
  const { t: tCommon } = useTranslation("common")
  const [exporting, setExporting] = useState(false)

  const handleClickExport = () => {
    setExporting(true)

    if (refetch) {
      refetch({ first: null }).then(() => {
        tableRef?.current?.handleExportCSV()
        setExporting(false)
      })
    } else if (onExport) {
      onExport()
      setExporting(false)
    } else {
      tableRef?.current?.handleExportCSV()
      setExporting(false)
    }
  }

  return (
    <div className="table-export-btn">
      <IconButton
        aria-label={tCommon("Export")}
        className="react-svg-wrapper"
        data-cy="table-export-button"
        disabled={exporting}
        icon={DownloadIcon}
        onClick={handleClickExport}
        priority="secondary"
        size="large"
        tone="neutral"
      />
    </div>
  )
}
