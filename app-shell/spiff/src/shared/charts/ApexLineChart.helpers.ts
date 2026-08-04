import { ChartOptions, ReportConfig, SeriesItem } from "./ApexLineChart.types"

export const modifyChartsWithTargetSeries = (series: SeriesItem[], options: ChartOptions): void => {
  let hasTargetSeries = null
  const colors: string[] = []
  const dashArray: number[] = []

  series.forEach((serie) => {
    if (serie.target) {
      hasTargetSeries = true
      colors.push("#4a55f2")
      dashArray.push(0)
    } else {
      colors.push("#c7ced4")
      dashArray.push(1.5)
    }
  })

  if (hasTargetSeries) {
    options.colors = colors
    options.stroke.dashArray = dashArray
  }
}

export const modifyBenchmarkLineCharts = (
  reportConfig: ReportConfig,
  options: ChartOptions,
): void => {
  // inverseBenchmark indicates that lower values on the benchmark line are the goal
  const { benchmarkLine, inverseBenchmark } = reportConfig

  let colors = ["#f90847", "#f6cc61", "#00c1a6"]
  if (inverseBenchmark) {
    colors = colors.reverse()
  }

  if (benchmarkLine) {
    options.stroke.width = 5
    options.fill = {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        colorStops: [
          [
            { offset: 0, color: colors[0], opacity: 1 },
            { offset: 50, color: colors[1], opacity: 1 },
            { offset: 100, color: colors[2], opacity: 1 },
          ],
        ],
      },
    }

    const defaults = { y: 402, fontSize: "13px", fontWeight: 600 }

    if (!options.annotations) {
      options.annotations = {}
    }

    options.annotations.texts = [
      { x: 52, text: "LOWEST", foreColor: colors[0], ...defaults },
      { x: 542, text: "MEDIUM", foreColor: colors[1], ...defaults },
      { x: 1000, text: "HIGHEST", foreColor: colors[2], ...defaults },
    ]
  }
}
