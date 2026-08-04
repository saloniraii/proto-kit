/**
 * Per-record patch mergers shared by every host that opens the
 * Lead / Account / Contact / Opportunity detail panels.  When a
 * panel's "Confirm changes" footer fires, the panel emits a
 * `Record<string, string>` patch keyed by the FieldRow ids it
 * wired up (e.g. `phone`, `industry`, `decisionMaker`).  These
 * helpers project that patch back onto the source record so the
 * next render — both the panel itself and any chat-side listview
 * cards that share the same data — reflects the save.
 *
 * String fields are passed through verbatim; a small allow-list
 * of non-string fields (booleans and numbers) is converted in
 * place so the round trip stays type-safe.  Unknown patch keys
 * (e.g. a future FieldRow we haven't taught the merger about) are
 * silently dropped — the panel will continue to show the new
 * value in its local edits map, but won't pollute the record
 * type with arbitrary strings.
 */

import type {
  SalesforceAccountCard,
  SalesforceContactCard,
  SalesforceLeadCard,
  SalesforceOpportunityCard,
} from './chatTypes'

type Patch = Record<string, string>

/* -------------------------------------------------------------------------- */
/* Lead                                                                       */
/* -------------------------------------------------------------------------- */

/*
 * Lead FieldRow id ↔ SalesforceLeadCard key mapping.  Most fields
 * are 1:1 (string → string); the boolean fields are stored as
 * 'Yes' / 'No' in the patch and converted back to booleans here.
 * Numeric `employees` is parsed back to a Number.
 */
const LEAD_STRING_KEYS = [
  'owner',
  'source',
  'phone',
  'email',
  'title',
  'company',
  'website',
  'industry',
  'decisionTimeframe',
  'salutation',
  'firstName',
  'lastName',
  'street',
  'city',
  'stateProvince',
  'zipPostalCode',
  'country',
] as const

export function applyLeadPatch(
  lead: SalesforceLeadCard,
  patch: Patch,
): SalesforceLeadCard {
  const next: SalesforceLeadCard = { ...lead }
  for (const key of LEAD_STRING_KEYS) {
    if (patch[key] !== undefined) {
      ;(next as Record<string, unknown>)[key] = patch[key]
    }
  }
  if (patch.decisionMaker !== undefined) {
    next.decisionMaker =
      patch.decisionMaker === 'Yes'
        ? true
        : patch.decisionMaker === 'No'
          ? false
          : undefined
  }
  if (patch.hasBudget !== undefined) {
    next.hasBudget =
      patch.hasBudget === 'Yes'
        ? true
        : patch.hasBudget === 'No'
          ? false
          : undefined
  }
  if (patch.employees !== undefined) {
    const numeric = Number(patch.employees.replace(/[^0-9.-]/g, ''))
    next.employees = Number.isFinite(numeric) ? numeric : undefined
  }
  /*
   * `name` is derived from firstName / lastName when those are
   * patched.  Refresh it so the panel header + listview cell
   * track the rename without a separate manual edit.
   */
  if (patch.firstName !== undefined || patch.lastName !== undefined) {
    const first = next.firstName ?? ''
    const last = next.lastName ?? ''
    const combined = `${first} ${last}`.trim()
    if (combined) next.name = combined
  }
  return next
}

/* -------------------------------------------------------------------------- */
/* Account                                                                    */
/* -------------------------------------------------------------------------- */

const ACCOUNT_STRING_KEYS = [
  'owner',
  'type',
  'industry',
  'annualRevenue',
  'employees',
  'phone',
  'website',
  'billingAddress',
  'parentAccount',
  'createdAt',
  'id',
] as const

export function applyAccountPatch(
  account: SalesforceAccountCard,
  patch: Patch,
): SalesforceAccountCard {
  const next: SalesforceAccountCard = { ...account }
  for (const key of ACCOUNT_STRING_KEYS) {
    if (patch[key] !== undefined) {
      ;(next as Record<string, unknown>)[key] = patch[key]
    }
  }
  return next
}

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

const CONTACT_STRING_KEYS = [
  'owner',
  'account',
  'title',
  'department',
  'email',
  'phone',
  'mobile',
  'mailingAddress',
  'reportsTo',
  'createdAt',
  'id',
] as const

export function applyContactPatch(
  contact: SalesforceContactCard,
  patch: Patch,
): SalesforceContactCard {
  const next: SalesforceContactCard = { ...contact }
  for (const key of CONTACT_STRING_KEYS) {
    if (patch[key] !== undefined) {
      ;(next as Record<string, unknown>)[key] = patch[key]
    }
  }
  return next
}

/* -------------------------------------------------------------------------- */
/* Opportunity                                                                */
/* -------------------------------------------------------------------------- */

/*
 * Opportunity FieldRow id ↔ SalesforceOpportunityCard key mapping.
 * Every editable field on the Opportunity panel maps to a string
 * key on the card payload — Salesforce represents amounts /
 * probabilities / dates as display strings in the unfurl shape, so
 * no numeric conversion is needed here (panel labels match the
 * card's own formatting).  AgentforceStage uses the same shape
 * via a direct spread for its listview round-trip — kept aligned
 * with this list so additions stay in lockstep.
 */
const OPPORTUNITY_STRING_KEYS = [
  'owner',
  'accountName',
  'stage',
  'type',
  'amount',
  'closeDate',
  'probability',
  'forecastCategory',
  'leadSource',
  'createdAt',
  'id',
  /*
   * `nextStep` lands here via the Jun 22 "edit-on-card" pattern —
   * the inline-editable adaptive Opportunity card surfaces a Next
   * Step field, and the patch needs to project back onto the
   * underlying record so the panel + the card both read from the
   * same effective payload.
   */
  'nextStep',
] as const

export function applyOpportunityPatch(
  opportunity: SalesforceOpportunityCard,
  patch: Patch,
): SalesforceOpportunityCard {
  const next: SalesforceOpportunityCard = { ...opportunity }
  for (const key of OPPORTUNITY_STRING_KEYS) {
    if (patch[key] !== undefined) {
      ;(next as Record<string, unknown>)[key] = patch[key]
    }
  }
  return next
}
