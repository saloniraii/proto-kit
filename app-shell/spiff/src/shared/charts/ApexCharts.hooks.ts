import { LegacyRef, RefObject, useCallback, useLayoutEffect, useState } from "react"
import ReactApexChart from "react-apexcharts"
import { mergeCallbacks } from "./ApexCharts.helpers"

/**
 * Navigate ApexCharts' weird ref to find the element
 */
const useApexChartElementRef = () => {
  const [chartElement, setChartElement] = useState<Element | null>(null)

  const setRef: LegacyRef<ReactApexChart> = useCallback(
    (chart: ReactApexChart & { chartRef: RefObject<Element> }) => {
      if (chart && chart.chartRef && chart.chartRef.current) {
        setChartElement(chart.chartRef.current)
      }
    },
    [],
  )

  return [chartElement, setRef] as const
}

const DATA_LABEL_SELECTOR = ".apexcharts-datalabel"

/**
 * React Apex Charts does not provide an option to control data label rotation, so imperatively
 * find and rotate the label text nodes.
 */
export const useRotateApexChartDataLabels = ({
  customOptions,
  degrees,
}: {
  customOptions: object
  degrees: number
}) => {
  const [element, setElement] = useApexChartElementRef()
  const rotate = useApexChartDataLabelsRotator({ degrees, element })
  useLayoutEffect(rotate)
  mergeCallbacks(customOptions, "chart.events.updated", rotate)
  return setElement
}

const useApexChartDataLabelsRotator = ({
  degrees,
  element,
}: {
  degrees: number
  element: Element | null
}) => {
  return useCallback(() => {
    if (!degrees || !element) return

    const dataLabels = Array.from(element.querySelectorAll<SVGTextElement>(DATA_LABEL_SELECTOR))
    dataLabels.forEach((dataLabel) => {
      const x = dataLabel.getAttribute("x")
      const y = dataLabel.getAttribute("y")
      const textAnchor = degrees > 0 ? "end" : "start"

      dataLabel.setAttribute("transform", `rotate(${degrees} ${x} ${y})`)
      dataLabel.setAttribute("text-anchor", textAnchor)
    })
  }, [element, degrees])
}
