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

/**
 * Team credited on the title screen. Each entry renders an avatar + role + name.
 * `photo` is optional: drop in an image path (e.g. 'images/team/aburnett.jpg')
 * and it renders instead of the initials placeholder — swap-in ready. `accent`
 * picks the initials-avatar gradient so the roster reads as a real team.
 */
const TEAM = [
    { role: 'Product', name: 'Allison Burnett', initials: 'AB', accent: 'blue', photo: 'images/team/allison-burnett.png' },
    { role: 'Design', name: 'Nicole McGovern', initials: 'NM', accent: 'indigo', photo: 'images/team/nicole-mcgovern.png' },
    { role: 'Engineering', name: 'Uma Bisht', initials: 'UB', accent: 'teal', photo: 'images/team/uma-bisht.png' },
];

export default class DemoMenu extends LightningElement {
    get kicker() {
        return COPY.menuKicker;
    }

    get heading() {
        return COPY.menuTitle;
    }

    get demos() {
        return DEMOS;
    }


    /** Team credits — each augmented with derived flags/classes for the template. */
    get team() {
        return TEAM.map((person) => ({
            ...person,
            hasPhoto: !!person.photo,
            avatarClass: `demo-menu__avatar demo-menu__avatar_${person.accent}`,
        }));
    }

    handleSelect(event) {
        const { id } = event.currentTarget.dataset;

        // Check if it's a sub-item first
        for (const demo of DEMOS) {
            if (demo.subItems) {
                const subItem = demo.subItems.find((s) => s.id === id);
                if (subItem) {
                    seedDemo(id);
                    navigate(subItem.startPath);
                    return;
                }
            }
        }

        // Otherwise it's a main demo
        const demo = DEMOS.find((d) => d.id === id);
        if (!demo) return;
        // Reset + seed this demo's starting state, then land on its start path.
        seedDemo(id);
        navigate(demo.startPath);
    }
}
