import React from "react"
import BootstrapTable, { BootstrapTableProps } from "react-bootstrap-table-next"

// API Docs
// https://react-bootstrap-table.github.io/react-bootstrap-table2/docs/table-props.html

// Storybook Examples
// https://react-bootstrap-table.github.io/react-bootstrap-table2/storybook/index.html?selectedKind=Basic%20Table&selectedStory=basic%20table&full=0&addons=1&stories=1&panelRight=0&addonPanel=storybook%2Factions%2Factions-panel

export const StandardTable = ({ columns, data, keyField, ...rest }: BootstrapTableProps) => {
  if (!columns.length) return null

  return <BootstrapTable bootstrap4 columns={columns} data={data} keyField={keyField} {...rest} />
}
