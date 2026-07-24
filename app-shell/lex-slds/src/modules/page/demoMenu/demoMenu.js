import { LightningElement } from 'lwc';
import { DEMOS, COPY, seedDemo } from 'demo/demoConfig';
import { navigate } from '../../../router';

/**
 * page-demoMenu — the presentation title screen.
 *
 * Renders one card per entry in demoConfig.DEMOS. Selecting a card seeds the
 * clean localStorage state for that demo (seedDemo) and then navigates to its
 * startPath. Rendered chromeless (no CRM rail/header) via the `chromeless: true`
 * flag on its route — see routes.config.js + shell/app.
 *
 * This component owns no demo state of its own; everything is driven by
 * demoConfig so a presenter can retune copy/order/timing in one file.
 */
export default class DemoMenu extends LightningElement {
    get kicker() {
        return COPY.menuKicker;
    }

    get heading() {
        return COPY.menuTitle;
    }

    get subtitle() {
        return COPY.menuSubtitle;
    }

    get demos() {
        return DEMOS;
    }

    handleSelect(event) {
        const { id } = event.currentTarget.dataset;
        const demo = DEMOS.find((d) => d.id === id);
        if (!demo) return;
        // Reset + seed this demo's starting state, then land on its start path.
        seedDemo(id);
        navigate(demo.startPath);
    }
}
