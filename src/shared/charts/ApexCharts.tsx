import React from "react"
import { renderToString } from "react-dom/server"
import DownloadIcon from "shared/icons/basic/download.svg?react"
import { ColumnFormatEnum, DataFormatEnum } from "types"
import { formatValueByType } from "utilities/standardFormatter"
import { ApexBarChartProps } from "./ApexBarChart"
import { formatAnnotations } from "./ApexCharts.helpers"
import * as types from "./ApexCharts.types"

export type axisType = {
  xAxis: {
    format?: ColumnFormatEnum | DataFormatEnum | null
    title?: string
  }
  yAxis: {
    format?: ColumnFormatEnum | DataFormatEnum | null
    title?: string
  }
}

type defaultChartOptionsProps = ApexBarChartProps & {
  canDownload?: Maybe<boolean>
}

type responseType = {
  annotations: ReturnType<typeof formatAnnotations> | {}
  chart: types.chartType
  dataLabels: types.dataLabelsType
  fill?: types.fillType
  grid?: types.gridType
  plotOptions?: types.plotOptionsType
  stroke?: types.strokeType
  tooltip: types.tooltipType
  xaxis: types.axisType
  yaxis: types.axisType
}

export const defaultChartOptions = (props?: defaultChartOptionsProps): responseType => {
  const { annotations = null, axis = null, canDownload = true, isHorizontal = false } = props ?? {}

  const dataLabelFormat = isHorizontal ? axis?.xAxis.format : axis?.yAxis.format

  return {
    annotations: formatAnnotations(annotations),
    chart: {
      animations: { speed: 400 },
      fontFamily: "Hellix, sans-serif",
      toolbar: {
        tools: {
          // Apex expects a plain HTML string
          download: canDownload
            ? renderToString(<DownloadIcon color="grey500" size="large" />)
            : "",
          pan: false,
          reset: false,
          selection: false,
          zoom: false,
          zoomin: false,
          zoomout: false,
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => {
        return formatValueByType(val, dataLabelFormat, { fractionDigits: 0 })
      },
      style: typographyStyles,
    },
    tooltip: { enabled: false },
    xaxis: {
      labels: {
        formatter: (val) => {
          return formatValueByType(val, axis?.xAxis.format, { fractionDigits: 0 })
        },
        minHeight: 80,
        style: typographyStyles,
      },
      title: {
        style: { ...typographyStyles, fontSize: 11 },
        text: axis?.xAxis.title,
      },
    },
    yaxis: {
      labels: {
        formatter: (val) => {
          return formatValueByType(val, axis?.yAxis.format, { fractionDigits: 0 })
        },
        minHeight: 60,
        style: typographyStyles,
      },
      title: {
        style: { ...typographyStyles, fontSize: 11 },
        text: axis?.yAxis.title,
      },
    },
  }
}

export const typographyStyles: types.typographyStylesType = {
  fontSize: 12,
  fontWeight: 500,
}
