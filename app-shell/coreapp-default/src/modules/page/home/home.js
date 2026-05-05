import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import DemoModal from 'ui/demoModal';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { linkHref, navigate } from '../../../router';

/**
 * Home page — edition-aware.
 *   edition === 'full'  (Standard / Console): renders the LBC gallery that
 *                        has been here since day one. Deliberately kept for
 *                        the developer/demo experience those apps target.
 *   edition !== 'full' (Starter / Pro Suite / Freemium): renders the Suite
 *                        home layout — welcome header, optional Welcome Mat
 *                        (Freemium only), and a collapsible Spotlight
 *                        section with 6-11 recipe tiles, plus a "View all"
 *                        link to the spotlight library.
 */

export default class Home extends LightningElement {
    // Gallery state preserved from pre-Phase-H version.
    inputValue = '';
    checkboxGroupValues = [];
    selectedRadioValue = 'option1';
    selectedComboboxValue = 'option1';
    sliderValue = 50;
    textAreaValue = '';
    dateValue = '';
    toggleValue = false;

    _edition = getCurrentEdition();
    _unsub;

    connectedCallback() {
        this._unsub = subscribe((edition) => { this._edition = edition; });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    /* --- edition branching --- */

    get isSuiteEdition() {
        return this._edition !== 'full';
    }

    get isGalleryEdition() {
        return !this.isSuiteEdition;
    }

    get isFreemium() {
        return this._edition === 'freemium';
    }

    /* --- Suite home content --- */

    get welcomeTitle() {
        switch (this._edition) {
            case 'freemium': return 'Welcome to Salesforce — Free edition';
            case 'starter': return 'Welcome to Starter Suite';
            case 'prosuite': return 'Welcome to Pro Suite';
            default: return 'Welcome';
        }
    }

    get welcomeSubtitle() {
        switch (this._edition) {
            case 'freemium':
                return 'Explore a curated subset of Starter. Here are some suggestions to get you started.';
            case 'starter':
                return 'Your sales CRM is ready. Work your way through the suggestions below to get your org humming.';
            case 'prosuite':
                return 'Sales, service, and marketing in one place. Here is what to set up next.';
            default:
                return '';
        }
    }

    get spotlightTiles() {
        // Show up to 6 tiles on the home; the rest are accessible via the
        // "View all suggestions" link which routes to /spotlightLibrary.
        return getRecipesForEdition(this._edition).slice(0, 6);
    }

    get spotlightViewAllPath() {
        return '/spotlightLibrary';
    }

    get gettingStartedHref() {
        return linkHref('/getting-started');
    }

    /* --- Gallery page handlers (preserved) --- */

    get comboboxOptions() {
        return [
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' },
            { label: 'Option 3', value: 'option3' },
        ];
    }

    get radioOptions() {
        return [
            { label: 'Radio Option 1', value: 'option1' },
            { label: 'Radio Option 2', value: 'option2' },
            { label: 'Radio Option 3', value: 'option3' },
        ];
    }

    get checkboxOptions() {
        return [
            { label: 'Checkbox Option 1', value: 'checkbox1' },
            { label: 'Checkbox Option 2', value: 'checkbox2' },
            { label: 'Checkbox Option 3', value: 'checkbox3' },
        ];
    }

    handleInputChange(event) { this.inputValue = event.detail.value; }
    handleCheckboxChange(event) { this.checkboxGroupValues = event.detail.value; }
    handleRadioChange(event) { this.selectedRadioValue = event.detail.value; }
    handleComboboxChange(event) { this.selectedComboboxValue = event.detail.value; }
    handleSliderChange(event) { this.sliderValue = event.detail.value; }
    handleTextAreaChange(event) { this.textAreaValue = event.detail.value; }
    handleDateChange(event) { this.dateValue = event.detail.value; }
    handleToggleChange(event) { this.toggleValue = event.detail.checked; }

    handleButtonClick() {
        Toast.show({ label: 'Button clicked', message: 'Base button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleSuccessButton() {
        Toast.show({ label: 'Success', message: 'Success button was clicked.', variant: 'success', mode: 'dismissible' });
    }
    handleNeutralButton() {
        Toast.show({ label: 'Neutral', message: 'Neutral button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleBrandButton() {
        Toast.show({ label: 'Brand', message: 'Brand button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleDestructiveButton() {
        Toast.show({ label: 'Destructive', message: 'Destructive button was clicked.', variant: 'error', mode: 'dismissible' });
    }
    handleOpenModal() {
        DemoModal.open({ size: 'medium', label: 'Demo Modal' });
    }

    /* --- Suite home handlers --- */

    handleOpenGettingStarted(event) {
        event.preventDefault();
        navigate('/getting-started');
    }
}
