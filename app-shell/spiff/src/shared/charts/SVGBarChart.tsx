import React from "react"
import classNames from "classnames"
import { maxBy, meanBy } from "lodash"
import { SVGBar } from "shared/charts/SVGBar"
import { SVGLinearGradient } from "shared/charts/SVGLinearGradient"
import { useTranslation } from "src/i18n"
import { bahamas500, coral500, coral600 } from "styles/variables"

const AVERAGE_PADDING = 70
const LABEL_PADDING = 20
const DECREASING_COLOR_END = coral500
const DECREASING_COLOR_START = coral600
const INCREASING_COLOR_END = bahamas500
const INCREASING_COLOR_START = bahamas500

export type SVGBarChartProps = {
  barPadding?: number
  barWidth?: number
  className?: string
  data: Array<{ key: string; label: string; value?: number }>
  height: number
  id?: string
  increasing?: boolean
  showAverage?: boolean
  showLabels?: boolean
  showTooltip?: boolean
  valueFormatter: (value: number) => string
}

export const SVGBarChart = ({
  barPadding = 12,
  barWidth = 6,
  className,
  data,
  height,
  id = "barChart",
  increasing = true,
  showAverage = true,
  showLabels = true,
  showTooltip,
  valueFormatter,
}: SVGBarChartProps) => {
  const { t } = useTranslation("common")

  if (!data) return null

  const labelPadding = showAverage ? LABEL_PADDING * 2 : LABEL_PADDING // if showing average, add padding to accommodate for average line at top
  const chartWidth = data.length * (barWidth + barPadding) - barPadding // calculate chart width based on bar count, width and padding
  const svgWidth = showAverage ? chartWidth + AVERAGE_PADDING : chartWidth //  add padding to accommodate for average display
  const barHeight = showLabels ? height - labelPadding : height // add padding to accommodate for labels
  const meanValue =
    meanBy(
      data.filter(({ value }) => value || value === 0),
      "value",
    ) || 0 // get average value for line removing any null values
  const maxValue = maxBy(data, (datum) => datum.value || 0)?.value ?? 0 // get max value to calculate height
  const factor = maxValue ? barHeight / maxValue : 0 // get factor to times value by to proportionally render heights based on values
  const startColor = increasing ? INCREASING_COLOR_START : DECREASING_COLOR_START
  const endColor = increasing ? INCREASING_COLOR_END : DECREASING_COLOR_END

  return (
    <div className={classNames("bar-chart-container", showAverage && "with-average", className)}>
      {/* add height to SVG to accommodate for average label at top */}
      {/* add margin left to center the bars only, not the bars and the average label */}
      <svg
        height={height + 20}
        viewBox={`0 0 ${svgWidth} ${height}`}
        width={svgWidth}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* add id to gradient id to each bar has its own gradient, otherwise they will all be the same */}
        <SVGLinearGradient endColor={endColor} id={id} startColor={startColor} />
        {/* move bars left by half the width so they are always centered */}
        {/* move bars down if average is shown to keep the average total from being rendered outside the SVG */}
        <g
          style={{
            transform: `translate(0px, ${showAverage ? LABEL_PADDING : 0}px)`,
          }}
        >
          {data.map((datum, index) => {
            const hasValue = !!datum.value || datum.value === 0
            const defaultedValue = datum.value ?? 0
            const height = hasValue ? defaultedValue * factor : (meanValue * factor) / 2 // add fallback height if there is no value to show gray bars
            const yValue = hasValue // add fallback yValue if there is no value to show gray bars
              ? barHeight - defaultedValue * factor
              : barHeight - (meanValue * factor) / 2

            // use max and min to ensure there is always a bar shown, even with 0 values
            return (
              <SVGBar
                key={datum.key}
                fill={hasValue ? `url(#barGradient-${id})` : "#c7ced4"}
                height={Math.max(barWidth / 2, height)}
                rx={barWidth / 2}
                showTooltip={showTooltip}
                value={datum.value ?? 0}
                valueFormatter={valueFormatter}
                width={barWidth}
                x={(chartWidth / data.length) * index + barPadding / 2}
                y={Math.min(barHeight - barWidth / 2, yValue)}
              />
            )
          })}
        </g>
        {/* move labels over bar width to center on bar */}
        {showLabels && (
          <g style={{ transform: `translate(${barWidth / 2}px, 0px)` }}>
            {data.map((datum, index) => (
              <text
                key={datum.key}
                className="bar-label"
                x={(chartWidth / data.length) * index + barPadding / 2}
                y={height}
              >
                {datum.label}
              </text>
            ))}
          </g>
        )}
        {/* move average line to the average value plus label padding */}
        {/* fall back to a minimum height for all zero values */}
        {showAverage && (
          <g
            style={{
              transform: `translate(0px, ${
                Math.min(barHeight - barWidth / 2, barHeight - meanValue * factor) + LABEL_PADDING
              }px)`,
            }}
          >
            <text className="average-total" x={svgWidth} y={-12}>
              {valueFormatter(meanValue)}
            </text>
            <line className="average-line" x2={svgWidth} />
            <text className="average-label" x={svgWidth} y={20}>
              {t("Average")}
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}
