import { LightningElement } from 'lwc';
import { navigate } from '../../../router';

/**
 * ui-back-to-menu — the single, canonical "← Menu" affordance shared by every
 * demo surface (signup, home, coworker). Rendering it from one component
 * guarantees the button treatment, position, and behaviour never drift between
 * experiences: it is always the same quiet white pill pinned bottom-left, and
 * always navigates back to the demo menu.
 *
 * Usage: <ui-back-to-menu></ui-back-to-menu>
 * The host page decides *whether* to show it (e.g. only inside a seeded demo);
 * this component owns *how* it looks and *where* it goes.
 */
export default class BackToMenu extends LightningElement {
    handleClick() {
        navigate('/demos');
    }
}
