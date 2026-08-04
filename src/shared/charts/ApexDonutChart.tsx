import React from "react"
import { merge, sortBy } from "lodash"
import ReactApexChart from "react-apexcharts"
import { renderToString } from "react-dom/server"
import { defaultChartOptions } from "./ApexCharts"
import { getDefaultTooltip } from "./ApexDonutChart.helpers"
import { mapValuesToColors } from "./helpers"

export type Series = Array<{ color?: string; id?: string; label: string; value: number }>

export type TooltipFormatter = (series: Series, seriesIndex: number) => string | React.ReactElement

export type ApexDonutChartProps = {
  children?: (series: Series) => void
  className?: string
  customOptions?: Object
  onDataPointSelection?: (series: Series, seriesIndex: number) => void
  series: Series
  size?: number
  tooltipFormatter?: TooltipFormatter
}

export const ApexDonutChart = ({
  children,
  className,
  customOptions = {},
  size = 200,
  series: rawSeries,
  onDataPointSelection,
  tooltipFormatter,
}: ApexDonutChartProps) => {
  // ignore null, undefined or 0 values
  rawSeries = rawSeries.filter(({ value }) => !!value)
  const colors = mapValuesToColors(rawSeries)
  const series = sortBy(rawSeries, "value").map((serie, index) => ({
    ...serie,
    color: serie.color || colors[index],
  }))
  const isEmpty = series.length === 0

  const defaultTooltipFormatter = getDefaultTooltip(isEmpty)

  const options = merge(
    defaultChartOptions(),
    {
      chart: {
        animations: { enabled: !isEmpty },
        events: {
          dataPointSelection: onDataPointSelection
            ? (_event, _chartContext, { dataPointIndex }: { dataPointIndex: number }) => {
                onDataPointSelection(series, dataPointIndex)
              }
            : undefined,
        },
      },
      dataLabels: { enabled: false },
      fill: {
        colors: isEmpty ? "#b7c0c8" : colors,
        opacity: 1,
      },
      labels: series.map(({ label }) => label),
      legend: { show: false },
      plotOptions: {
        pie: {
          expandOnClick: false,
          size,
        },
      },
      states: {
        active: {
          filter: { type: "none" },
        },
      },
      stroke: { show: !isEmpty, width: 1.5 },
      tooltip: {
        enabled: true,
        theme: "light",
        custom: tooltipFormatter
          ? ({ seriesIndex }: { seriesIndex: number }) => {
              const content = tooltipFormatter(series, seriesIndex)
              // Apex expects a plain HTML string
              return React.isValidElement(content) ? renderToString(content) : content
            }
          : defaultTooltipFormatter,
        y: {
          formatter: (_value, { seriesIndex }: { seriesIndex: number }) =>
            series[seriesIndex]?.value,
        },
      },
    },
    customOptions,
  )

  return (
    <div className={className}>
      <ReactApexChart
        height={size + 36} // add 36px to ignore top and bottom offset
        options={options}
        series={isEmpty ? [1] : series.map(({ value }) => Math.abs(value))}
        type="donut"
        width={size}
      />
      {children && children(series)}
    </div>
  )
}
