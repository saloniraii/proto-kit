import { LightningElement, api } from 'lwc';
import { getCloud } from 'data/clouds';

/**
 * Salesforce Go Initial Setup card — SFGo Component Library node 17032-73862.
 *
 * A cloud-scoped setup pitch. Unlike sfg-feature-card (one card per feature,
 * eight lifecycle states), this card is one card per cloud (or per product
 * within a cloud, like the two Financial Services variants). Every card
 * carries the same title ("Initial Cloud Setup") and CTA ("Get Started");
 * the visual differentiation lives in the hero band — a Figma-exported SVG
 * illustration that includes its own cloud-tinted gradient background.
 *
 * ## Illustrations
 *
 * Every illustration ships as a standalone SVG in ./assets/, sized 375×211
 * with the rounded-corner frame + gradient wash baked in. Because the frame
 * lives inside the SVG, this component's hero band is just a plain container
 * that lets the image stretch to fill it — no per-cloud CSS gradient class
 * is needed anymore.
 *
 * Available slugs today (matches ./assets/<slug>.svg one-to-one):
 *   sales, revenue, partner, field-service, communication, itsm, hr-service,
 *   healthcare, public-sector, education,
 *   fsc-household, fsc-compliance,      — Financial Services Cloud variants
 *   fs-unified-scheduling,              — Field Service Cloud variant
 *   foundations,                        — Agentforce tab "Set up Foundations"
 *   service                             — Service Cloud
 *
 * Passing an unknown slug (or omitting `illustration` entirely) hides the
 * hero band; the card still renders with its cloud row + title + description
 * + CTA. Add a new illustration by dropping the SVG into ./assets/ and
 * adding an import + entry below.
 *
 * @api cloud         : cloud identifier from `data/clouds` (drives the
 *                      cloud row label + icon). Independent of
 *                      `illustration` so a single cloud can host multiple
 *                      product cards (e.g. two Financial Services entries
 *                      using different illustrations).
 * @api illustration  : image slug from the table above. Optional — see
 *                      above for the fallback behavior.
 * @api title         : card headline (defaults to "Initial Cloud Setup").
 * @api description   : body copy under the title.
 * @api ctaLabel      : primary CTA label (defaults to "Get Started").
 * @api setupId       : stable id threaded through the `cta` event so a
 *                      parent can route to /setup/salesforce-go/
 *                      initial-setup/<setupId> without walking the DOM.
 *                      Falls back to `cloud` when omitted.
 * @api placeholder   : when true, the card renders as an invisible spacer —
 *                      used to fill trailing cells so the 3-col grid stays
 *                      aligned.
 *
 * Events dispatched:
 *   cta { cloud, setupId, title } — primary CTA click. Bubbles + composed
 *   so parents can wire routing without walking the DOM.
 */

import sales from './assets/sales.svg?url';
import revenue from './assets/revenue.svg?url';
import partner from './assets/partner.svg?url';
import fieldService from './assets/field-service.svg?url';
import communication from './assets/communication.svg?url';
import itsm from './assets/itsm.svg?url';
import hrService from './assets/hr-service.svg?url';
import healthcare from './assets/healthcare.svg?url';
import publicSector from './assets/public-sector.svg?url';
import education from './assets/education.svg?url';
import fscHousehold from './assets/fsc-household.svg?url';
import fscCompliance from './assets/fsc-compliance.svg?url';
import fsUnifiedScheduling from './assets/fs-unified-scheduling.svg?url';
import foundations from './assets/foundations.svg?url';
import service from './assets/service.svg?url';

const ILLUSTRATIONS = {
    sales,
    foundations,
    service,
    revenue,
    partner,
    'field-service': fieldService,
    communication,
    itsm,
    'hr-service': hrService,
    healthcare,
    'public-sector': publicSector,
    education,
    'fsc-household': fscHousehold,
    'fsc-compliance': fscCompliance,
    'fs-unified-scheduling': fsUnifiedScheduling,
};

export default class InitialSetupCard extends LightningElement {
    @api cloud = 'sales';
    @api illustration;
    @api title = 'Initial Cloud Setup';
    @api description =
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla eu urna ex. Nam at orci ornare dui fringilla fringilla vel feugiat dolor. Maecenas nec lacus pellentesque, interdum sapien in, pellentesque augue.';
    @api ctaLabel = 'Get Started';
    @api setupId;
    @api placeholder = false;

    get isPlaceholder() {
        return this.placeholder;
    }

    /** Resolve the cloud display label from the shared clouds registry.
     *  Falls back to whatever id was passed so a fresh cloud that hasn't
     *  been added to data/clouds yet still shows something legible. */
    get cloudLabel() {
        const resolved = getCloud(this.cloud);
        return resolved ? resolved.label : this.cloud || '';
    }

    /** Resolve the illustration URL. First tries the explicit
     *  `illustration` slug; falls back to the cloud id so records that
     *  don't opt into a specific product variant still get their
     *  cloud's default illustration (e.g. cloud='sales' with no
     *  illustration slug still renders the Sales SVG). */
    get illustrationUrl() {
        if (this.illustration && ILLUSTRATIONS[this.illustration]) {
            return ILLUSTRATIONS[this.illustration];
        }
        return ILLUSTRATIONS[this.cloud];
    }

    get hasIllustration() {
        return !!this.illustrationUrl;
    }

    get hostClass() {
        return this.isPlaceholder
            ? 'sfg-iscard sfg-iscard_placeholder'
            : 'sfg-iscard';
    }

    handleCtaClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('cta', {
                detail: {
                    cloud: this.cloud,
                    setupId: this.setupId || this.cloud,
                    title: this.title,
                },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
