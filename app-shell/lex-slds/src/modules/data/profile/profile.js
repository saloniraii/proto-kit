/**
 * Profile — the current signed-in user for this prototype.
 * Single hardcoded object; swap the values here to change the name
 * that renders in the Salesforce Go hero (and any other page that
 * imports this module in future).
 */

const PROFILE = {
    firstName: 'MaryAnn',
    lastName: '',
    email: 'maryann@salesforce.com',
    edition: 'Enterprise Edition',
};

export function getProfile() {
    return { ...PROFILE };
}

export function getProfileFirstName() {
    return PROFILE.firstName;
}
