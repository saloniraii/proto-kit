/**
 * SLDS 2 palette for Chart.js, canvas, and inline styles where CSS custom
 * properties cannot be consumed directly. Values match the Global Styling
 * Hooks hex fallbacks. Ported from command-center-playground/chartTheme.js.
 */
export const S2 = Object.freeze({
    accent: '#066AFE',
    success: '#0B827C',
    warning: '#8C4B02',
    error: '#B60554',
    info: '#0176D3',
    onSurface1: '#5C5C5C',
    onSurface2: '#2E2E2E',
    onSurface3: '#03234D',
    surface1: '#FFFFFF',
    surface2: '#F3F3F3',
    border1: '#C9C9C9',
    dataIndigo: '#5867e8',
    dataTeal: '#0d9dda',
    dataPurple: '#8e33ff',
    dataGold: '#ca8501',
    dataPink: '#e3066a',
    white: '#FFFFFF',
    tooltipBg: 'rgba(3, 45, 96, 0.9)',
    tooltipBorder: 'rgb(3, 45, 96)',
    infoContainer: '#D8E6FE',
    errorContainer: '#FDDDE3',
    successContainer: '#ACF3E4',
    warningContainer: '#F9E3B6'
});

/** Multi-series chart colors (SLDS 2–aligned data-viz + semantic). */
export const CHART_SERIES = Object.freeze([
    S2.accent,
    S2.success,
    S2.warning,
    S2.dataIndigo,
    S2.error,
    S2.dataTeal,
    S2.dataPurple,
    S2.dataGold,
    S2.dataPink,
    S2.onSurface1
]);

export function areaFillAccent() {
    return 'rgba(6, 106, 254, 0.15)';
}

export function areaFillAccentSoft() {
    return 'rgba(6, 106, 254, 0.12)';
}

export function radarFillAccent() {
    return 'rgba(6, 106, 254, 0.2)';
}
