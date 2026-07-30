/**
 * Per-step configuration for the AOP editor.
 * Each AOP step page sets window.CURRENT_STEP to one of these keys.
 * main.js and preview.js read the active config to filter templates
 * and switch preview behaviour.
 *
 * Tool-to-step mapping lives in tools-data.js (each tool has a `steps` array).
 * Use getToolsForStep(stepKey) from tools-data.js to get the active tools.
 */

export const STEP_CONFIGS = {
  account_research: {
    stepNumber: 2,
    title: "Messaging & Positioning",
    description: "Shape tone, value props, and how your agent represents your brand in conversations.",
    defaultTemplateId: "account_research",
    galleryTemplateIds: ["account_research", "blank"],
    previewType: "account",
    previewEntity: "Account",
    previewDataKey: "ACCOUNT_DATA",
    previewSearchPlaceholder: "Search Accounts...",
    previewLookupIcon: "standard-account",
    previewLookupDefault: "Acme Corporation",
    previewEmptyText:
      'Select an account and click <strong>Preview</strong> to see the research summary.',
    lockedSections: ["Run Condition", "Required", "Nice-to-haves"],
  },

  find_prospects: {
    stepNumber: 3,
    title: "Knowledge & Data",
    description:
      "Define which data sources and rules the agent uses to decide who to engage.",
    defaultTemplateId: "find_prospects",
    galleryTemplateIds: ["find_prospects", "blank"],
    previewType: "prospect",
    previewEntity: "Account",
    previewDataKey: "ACCOUNT_DATA",
    previewSearchPlaceholder: "Search Accounts...",
    previewLookupIcon: "standard-account",
    previewLookupDefault: "Acme Corporation",
    previewEmptyText:
      'Select an account and click <strong>Preview</strong> to see discovered prospects.',
    lockedSections: [
      "Instructions",
      "A prospect is a great fit if…",
      "A prospect is an acceptable fit if…",
      "A prospect is a bad fit if…",
    ],
  },

  actions: {
    stepNumber: 4,
    title: "Actions",
    description:
      "Give your agent instructions for how to write emails, call scripts, and send messages.",
    defaultTemplateId: "actions",
    galleryTemplateIds: ["actions", "blank"],
    previewType: "actions",
    previewEntity: "Account",
    previewDataKey: "ACCOUNT_DATA",
    previewSearchPlaceholder: "Search Accounts...",
    previewLookupIcon: "standard-account",
    previewLookupDefault: "Acme Corporation",
    previewEmptyText:
      'Select an account and click <strong>Preview</strong> to see generated actions.',
    lockedSections: [
      "Message Strategy",
      "Personalization Requirements",
      "Channel Standards",
      "Deliverables",
    ],
  },

  full_preview: {
    stepNumber: 5,
    title: "Full Preview",
    previewType: "full_preview",
    previewEntity: "Account",
    previewDataKey: "ACCOUNT_DATA",
    previewSearchPlaceholder: "Search Accounts...",
    previewLookupIcon: "standard-account",
    previewLookupDefault: "Acme Corporation",
  },
};

export function getStepConfig() {
  const key = window.CURRENT_STEP || "account_research";
  return STEP_CONFIGS[key] || STEP_CONFIGS.account_research;
}
