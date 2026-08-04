import ReactApexChart from "react-apexcharts"
import { axisType } from "./ApexCharts"
import { annotation } from "./ApexCharts.helpers"
import * as types from "./ApexCharts.types"

export type SeriesItem = {
  target?: string
}

type AnnotationText = {
  fontSize: string
  fontWeight: number
  foreColor: string
  text: string
  x: number
  y: number
}

type FillGradient = {
  colorStops: Array<Array<{ color: string; offset: number; opacity: number }>>
  shadeIntensity: number
}

/**
 * Chart options type for the ApexLineChart component.
 * Compatible with responseType from defaultChartOptions.
 */
export type ChartOptions = {
  [key: string]: unknown
  annotations?: {
    [key: string]: unknown
    texts?: AnnotationText[]
  }
  chart: types.chartType
  colors?: string[]
  dataLabels?: types.dataLabelsType
  fill?:
    | types.fillType
    | {
        gradient: FillGradient
        type: string
      }
  stroke: {
    [key: string]: unknown
    dashArray?: number[]
    width?: number
  }
  tooltip?: types.tooltipType
}

export type ReportConfig = {
  benchmarkLine?: boolean
  inverseBenchmark?: boolean | string
}

type ReactApexChartProps = React.ComponentPropsWithoutRef<typeof ReactApexChart>

export type ApexLineChartProps = Omit<ReactApexChartProps, "options" | "type"> & {
  annotations?: Maybe<annotation[]>
  axis?: axisType
  customOptions?: ReactApexChartProps["options"]
  reportConfig?: ReportConfig
  series: SeriesItem[]
}
