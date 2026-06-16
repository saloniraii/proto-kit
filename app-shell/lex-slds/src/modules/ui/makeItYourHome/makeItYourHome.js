import { LightningElement } from 'lwc';

/**
 * "Make It Your Home" tile — production explainer card on the Suite home
 * page. Mirrors the core app screenshot composition: instructional text on top,
 * search-bar + chevron mock UI on the bottom with a curved pencil-with-arrow
 * callout pointing at the chevron.
 *
 * No interactivity — purely illustrative. Production renders this from a
 * static image asset; we hand-build the mock UI so it scales crisply at any
 * size without requiring an SVG vendor pass.
 */
export default class MakeItYourHome extends LightningElement {}
