export type typographyStylesType = {
  colors?: string[]
  fontSize?: number
  fontWeight?: number
}

export type chartType = {
  animations: {
    animateGradually?: {
      enabled: boolean
    }
    speed: number
  }
  fontFamily: string
  toolbar: {
    tools: {
      download: string
      pan: boolean
      reset: boolean
      selection: boolean
      zoom: boolean
      zoomin: boolean
      zoomout: boolean
    }
  }
}

export type dataLabelsType = {
  enabled: boolean
  formatter?: (val: any) => number
  offsetX?: number
  offsetY?: number
  style?: typographyStylesType
}

export type fillType = {
  colors: string[]
  gradient: {
    gradientToColors: string[]
    type: string
  }
  opacity: number
  type: string
}

export type gridType = {
  show: boolean
}

export type plotOptionsType = {
  bar: {
    columnWidth: string
    dataLabels: {
      position: string
    }
    horizontal: boolean
  }
}

export type strokeType = {
  colors?: string[]
  curve?: "smooth" | "straight" | "stepline"
  dashArray?: number[]
  show?: boolean
  width?: number
}

export type tooltipType = {
  enabled: boolean
}

export type axisType = {
  labels: {
    formatter: (val: any) => number
    minHeight: number
    style: typographyStylesType
  }
  title: {
    style: typographyStylesType
    text?: string
  }
}
