import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { getCurrentEdition } from '../../../build/editionContext';
import UpgradeModal from 'ui/upgradeModal';
import UnlockModal from 'ui/unlockModal';

/**
 * FreeQuote page — standalone Quotes "fake app" landing page. Mirrors
 * core/ui-easy-components/modules/runtime_sales_easy/freeQuoteContent/
 * for the prototype: hero section, 3 benefit cards (standard: icons),
 * play-image trigger that opens a tour-style modal, and a primary CTA
 * that chains into UpgradeModal.
 *
 * Reached from two places:
 *   1. quotesTeaser:cardTeaser's URL action: `/freemium/freeQuote`
 *   2. Manually by visiting the route in any edition (for demo/QA)
 */

const BENEFITS = [
    {
        key: 'b1',
        icon: 'standard:sales_cadence_target',
        title: 'Close deals faster',
        description: 'Build quotes with line items, discounts, and tax in minutes — no spreadsheet gymnastics.',
    },
    {
        key: 'b2',
        icon: 'standard:marketing_actions',
        title: 'Send and track',
        description: 'Email quotes directly to contacts and see when they are opened and signed.',
    },
    {
        key: 'b3',
        icon: 'standard:product_required',
        title: 'Stay in sync',
        description: 'Quote totals flow back to opportunities automatically, so forecasts stay accurate.',
    },
];

export default class FreeQuote extends LightningElement {
    benefits = BENEFITS;

    async handleExploreUpgrades() {
        await UpgradeModal.open({
            currentEdition: getCurrentEdition(),
            featureName: 'Quotes',
            size: 'medium',
            label: 'Unlock Quotes with Pro Suite',
        });
    }

    async handleTakeATour() {
        await UnlockModal.open({
            featureName: 'Quotes',
            title: 'Quotes product tour',
            description: 'A short guided walkthrough of Quotes would play here — live demos, Arcade recordings, or a Figma prototype live in production. This is a prototype placeholder.',
            currentEdition: getCurrentEdition(),
            size: 'small',
            label: 'Quotes tour',
        });
    }

    handleBackToOpportunities() {
        navigate('/opportunities');
    }
}
