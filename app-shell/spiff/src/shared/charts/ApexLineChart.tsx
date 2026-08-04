import React from "react"
import { extend } from "lodash"
import ReactApexChart from "react-apexcharts"
import { axisType, defaultChartOptions } from "./ApexCharts"
import { modifyBenchmarkLineCharts, modifyChartsWithTargetSeries } from "./ApexLineChart.helpers"
import { ApexLineChartProps, ChartOptions } from "./ApexLineChart.types"
import { ApexLineChartNoResults } from "./ApexLineChartNoResults"

export const ApexLineChart = ({
  annotations,
  axis,
  customOptions = {},
  height = 400,
  reportConfig = {},
  series,
  ...rest
}: ApexLineChartProps) => {
  const options = defaultChartOptions({
    annotations,
    axis: axis as axisType,
  }) as ChartOptions

  options.chart.animations.animateGradually = { enabled: false }

  options.dataLabels = { enabled: false }
  options.stroke = { curve: "smooth", width: 2 }
  options.tooltip = { enabled: true }

  modifyChartsWithTargetSeries(series, options)
  modifyBenchmarkLineCharts(reportConfig, options)

  extend(options, customOptions)

  if (!series || !series.length) {
    return <ApexLineChartNoResults />
  }

  return <ReactApexChart height={height} options={options} series={series} type="line" {...rest} />
}
