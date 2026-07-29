import { LightningElement, api } from 'lwc';

/**
 * Renders one of the 29 branded Salesforce Go cloud icons exported from the
 * SFGo Component Library Figma file (node 3755-9125). Each icon is a
 * 32×32 SVG with baked-in cloud colors — they do not inherit currentColor,
 * so this component is purely a lookup + <img> wrapper.
 *
 * @api name : cloud id from data/clouds (e.g. "sales", "field-service"). If
 *             the id is unknown, nothing renders.
 * @api size : "x-small" (16px) | "small" (20px) | "medium" (24px, default)
 *             | "large" (32px) | "xx-large" (48px). Custom pixel sizes can
 *             be applied via CSS on the host if needed.
 * @api alternativeText : accessible label. Defaults to the cloud name so
 *             screen readers hear e.g. "Sales cloud". Pass an empty string
 *             for purely decorative uses (when a visible text label sits
 *             alongside the icon).
 *
 * Each SVG is imported with Vite's `?url` suffix so the build emits it as
 * a hashed static asset in dist/ and produces a URL that works whether the
 * app is served from `/` or a nested path like `/pages/.../lex-slds/`.
 */

import agentforce from './assets/agentforce.svg?url';
import automotive from './assets/automotive.svg?url';
import commerce from './assets/commerce.svg?url';
import communication from './assets/communication.svg?url';
import consumerGoods from './assets/consumer-goods.svg?url';
import crossCloud from './assets/cross-cloud.svg?url';
import data from './assets/data.svg?url';
import education from './assets/education.svg?url';
import energy from './assets/energy.svg?url';
import fieldService from './assets/field-service.svg?url';
import financialServices from './assets/financial-services.svg?url';
import foundations from './assets/foundations.svg?url';
import healthcare from './assets/healthcare.svg?url';
import hrService from './assets/hr-service.svg?url';
import industries from './assets/industries.svg?url';
import insurance from './assets/insurance.svg?url';
import itsm from './assets/itsm.svg?url';
import lifeSciences from './assets/life-sciences.svg?url';
import loyalty from './assets/loyalty.svg?url';
import manufacturing from './assets/manufacturing.svg?url';
import marketing from './assets/marketing.svg?url';
import media from './assets/media.svg?url';
import netZero from './assets/net-zero.svg?url';
import nonprofit from './assets/nonprofit.svg?url';
import partner from './assets/partner.svg?url';
import publicSector from './assets/public-sector.svg?url';
import revenue from './assets/revenue.svg?url';
import sales from './assets/sales.svg?url';
import service from './assets/service.svg?url';
import tableau from './assets/tableau.svg?url';

const CLOUD_ICONS = {
    // Not a Salesforce "cloud" per data/clouds — Agentforce is
    // deliberately registered here (not in clouds.js) so it can be
    // referenced by name in SFGo tab/pill UI without leaking into
    // the Cloud combobox filter.
    agentforce,
    automotive,
    commerce,
    communication,
    'consumer-goods': consumerGoods,
    'cross-cloud': crossCloud,
    data,
    education,
    energy,
    'field-service': fieldService,
    'financial-services': financialServices,
    foundations,
    healthcare,
    'hr-service': hrService,
    industries,
    insurance,
    itsm,
    'life-sciences': lifeSciences,
    loyalty,
    manufacturing,
    marketing,
    media,
    'net-zero': netZero,
    nonprofit,
    partner,
    'public-sector': publicSector,
    revenue,
    sales,
    service,
    tableau,
};

const SIZE_CLASSES = {
    'x-small': 'sfg-cicon_x-small',
    small: 'sfg-cicon_small',
    medium: 'sfg-cicon_medium',
    large: 'sfg-cicon_large',
    'xx-large': 'sfg-cicon_xx-large',
};

export default class CloudIcon extends LightningElement {
    @api name;
    @api size = 'medium';
    @api alternativeText;

    get iconUrl() {
        return CLOUD_ICONS[this.name];
    }

    get hostClass() {
        const sizeClass = SIZE_CLASSES[this.size] || SIZE_CLASSES.medium;
        return `sfg-cicon ${sizeClass}`;
    }

    get altText() {
        if (this.alternativeText !== undefined) return this.alternativeText;
        if (!this.name) return '';
        return `${this.name.replace(/-/g, ' ')} cloud`;
    }
}
