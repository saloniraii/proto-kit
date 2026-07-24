import React from "react"
import { defaultsDeep } from "lodash"
import ReactApexChart from "react-apexcharts"
import { Flex } from "design_system/Flex"
import { useCurrentUser } from "shared/hooks"
import { useTranslation } from "src/i18n"
import { canExportReport } from "utilities/policies"
import { axisType, defaultChartOptions } from "./ApexCharts"
import { annotation } from "./ApexCharts.helpers"
import { useRotateApexChartDataLabels } from "./ApexCharts.hooks"

type ReactApexChartProps = Omit<React.ComponentPropsWithoutRef<typeof ReactApexChart>, "type">

export type ApexBarChartProps = ReactApexChartProps &
  React.HTMLAttributes<HTMLDivElement> & {
    annotations: Maybe<annotation[]>
    axis: axisType
    customOptions?: ReactApexChartProps["options"]
    isHorizontal?: boolean
    rotateDataLabelsBy?: number
  }

export const ApexBarChart = ({
  annotations,
  axis,
  customOptions = {},
  height = 400,
  isHorizontal = false,
  rotateDataLabelsBy = 0,
  series,
  ...rest
}: ApexBarChartProps) => {
  const { t } = useTranslation("scenes", { keyPrefix: "statements" })
  const { currentUser } = useCurrentUser()

  const options = defaultChartOptions({
    axis,
    annotations,
    isHorizontal,
    canDownload: canExportReport(currentUser),
  })

  const showGrid = !isHorizontal
  const offsetX = isHorizontal ? 55 : 0
  const offsetY = isHorizontal ? 0 : -24
  const gradientDirection = isHorizontal ? "horizontal" : "vertical"
  let gradientColors = ["#1BF2D8", "#00E1E1"]
  if (isHorizontal) {
    gradientColors = gradientColors.reverse()
  }

  options.dataLabels.offsetX = offsetX
  options.dataLabels.offsetY = offsetY
  options.dataLabels.style = { colors: ["#3f464f"] } // $color-grey-750
  options.fill = {
    colors: [gradientColors[0]], // think of as "gradientFromColors"
    opacity: 1,
    type: "gradient",
    gradient: {
      type: gradientDirection,
      gradientToColors: [gradientColors[1]],
    },
  }
  options.grid = { show: showGrid }

  options.plotOptions = {
    bar: {
      columnWidth: "45%",
      dataLabels: { position: "top" },
      horizontal: isHorizontal,
    },
  }
  options.stroke = { show: true, width: 2, colors: ["transparent"] }

  const setElement = useRotateApexChartDataLabels({ customOptions, degrees: rotateDataLabelsBy })

  if (!series || !series[0].data.length) {
    return (
      <Flex align="center" justify="center" style={{ height: "100%" }}>
        {t("No results found")}
      </Flex>
    )
  }

  return (
    <ReactApexChart
      height={height}
      options={defaultsDeep({}, customOptions, options)}
      ref={setElement}
      series={series}
      type="bar"
      {...rest}
    />
  )
}
