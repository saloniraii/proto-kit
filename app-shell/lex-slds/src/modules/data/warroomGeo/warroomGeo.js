/**
 * US map geometry for the Warroom bubble map.
 *
 * The map is drawn once into a fixed 640x400 viewBox and then scaled by
 * CSS, so the projection never needs to be recomputed and no resize
 * observer is required. This module runs `geoAlbersUsa` a single time at
 * import and exposes two things: the SVG path strings for the land and
 * the state borders, and a `project` helper that turns an account's
 * lng/lat into viewBox coordinates.
 *
 * `us-atlas/states-10m.json` is only about 114KB, so it is imported
 * directly rather than prebaked into path literals by a build script.
 */

import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import usTopo from 'us-atlas/states-10m.json';

const WIDTH = 640;
const HEIGHT = 400;

const statesFc = feature(usTopo, usTopo.objects.states);
const nationFc = feature(usTopo, usTopo.objects.nation);

// The extent insets the land from the viewBox edges. This is load
// bearing twice over: the legend sits along the bottom without covering
// land, and the map's svg scales to cover its column and crops the
// overflow, so the inset is the headroom that crop eats into. Tighten it
// and a wide column starts clipping the northern border.
const projection = geoAlbersUsa().fitExtent(
    [
        [24, 32],
        [WIDTH - 24, HEIGHT - 40]
    ],
    statesFc
);

const path = geoPath(projection);

export const US_GEO = {
    width: WIDTH,
    height: HEIGHT,
    // Filled silhouette of the country.
    landPath: path(nationFc) || '',
    // Internal state borders, drawn hairline-faint on top of the land.
    statesPath: path(mesh(usTopo, usTopo.objects.states, (a, b) => a !== b)) || ''
};

/**
 * Project a longitude/latitude pair into viewBox coordinates.
 * Returns null for points geoAlbersUsa cannot place (outside the US).
 */
export function project(lng, lat) {
    const c = projection([lng, lat]);
    return c ? { x: c[0], y: c[1] } : null;
}
