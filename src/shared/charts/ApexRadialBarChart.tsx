import React from "react"
import { merge } from "lodash"
import ReactApexChart from "react-apexcharts"
import { defaultChartOptions } from "./ApexCharts"

export type ApexRadialBarChartProps = {
  className?: string
  customOptions?: Object
  series: number[]
  size?: number
}

export const ApexRadialBarChart = ({
  className,
  customOptions = {},
  size = 200,
  series,
}: ApexRadialBarChartProps) => {
  const isEmpty = series.length === 0

  const options = merge(
    defaultChartOptions(),
    {
      chart: {
        height: size,
        selection: { enabled: false },
      },
      fill: {
        type: "gradient",
        gradient: {
          type: "diagonal1",
          gradientToColors: ["#5C63FF", "#8976FF"],
        },
      },
      plotOptions: {
        radialBar: {
          track: {
            background: isEmpty ? "#C7CED4" : "#F6F9FC",
          },
          dataLabels: {
            name: {
              show: false,
            },
            value: {
              show: true,
              color: "#18181A",
              fontSize: "40px",
              fontWeight: 500,
              formatter: (val: number) => `${Math.floor(val)}%`,
            },
          },
          hollow: {
            size: "70%",
          },
        },
      },
      states: {
        hover: {
          filter: { type: "none" },
        },
        active: {
          filter: { type: "none" },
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
        series={isEmpty ? [0] : series}
        type="radialBar"
        width={size}
      />
    </div>
  )
}
