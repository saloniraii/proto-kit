import { LightningElement, api } from 'lwc';
import { assetUrl } from 'data/assetUrl';

/**
 * ui-source-icon — a connector brand-mark renderer, reproducing SentOS's
 * sentos_common/icon contract: render an <img src={iconUrl}> and, on load
 * error (or when no URL is given), fall back to a lightning-icon by name.
 *
 * Grounded (codesearch core-264): the real Manage Connections modal
 * (sentos_results/sourcesModal → sourceTile) renders each connector via
 * <sentos_common-icon url={themeInfo.iconUrl}> — a SERVER-DELIVERED brand SVG
 * per connection — NOT a hardcoded SLDS icon-name. We reproduce that with
 * vendored canonical brand SVGs under /images/icons/source/*.svg and keep the
 * same img→lightning-icon fallback the real primitive uses.
 *
 * @api iconUrl   root-relative brand SVG (e.g. /images/icons/source/slack.svg).
 * @api iconName  SLDS fallback icon-name (e.g. standard:data_model).
 * @api alt       accessible name.
 */
export default class SourceIcon extends LightningElement {
    @api iconUrl;
    @api iconName = 'standard:data_model';
    @api alt = '';

    _errored = false;

    get showImage() {
        return !!this.iconUrl && !this._errored;
    }

    /** BASE_URL-resolved brand SVG (dev "/" + gh-pages "./"). */
    get resolvedSrc() {
        return this.iconUrl ? assetUrl(this.iconUrl) : this.iconUrl;
    }

    handleError() {
        // Mirror sentos_common/icon: on a broken URL, drop to the SLDS glyph.
        this._errored = true;
    }
}
