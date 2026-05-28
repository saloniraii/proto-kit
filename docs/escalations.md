# [264 PRD] Escalation Triggers & Agent Behavior

## Summary

Defines when and why the agent escalates a conversation to a human seller. Escalation uses a 3-condition model: an escalation topic is detected, lead information is captured, and (optionally) qualification criteria are met. All three must be true before the agent initiates escalation.

This PRD covers the trigger logic and agent behavior during escalation. It does not cover setup (see Setup & Routing Config PRD) or what happens after routing begins (see Runtime PRD).

| Points of Contact |                                               | PRD Change History |            |
| :---------------- | :-------------------------------------------- | :----------------- | :--------- |
| **PRD Status**    | Initial Draft                                 | **Initial Draft**  | 2026-04-27 |
| **GUS EPIC**      | [Live Escalations & Advanced Routing](https://gus.lightning.force.com/lightning/r/ADM_Epic__c/a3QEE000002C6N32AK/view) | | |
| **PRD Owner**     | [Tyler Schott](mailto:tschott@salesforce.com) |                    |            |
| **UX Lead**       | Kyle Mirro                                    |                    |            |
| **Architects**    | Daniel Crawford (Sales)                       |                    |            |
| **TPM**           | TBD                                           |                    |            |
| **EM**            | TBD                                           |                    |            |
| **CX**            | TBD                                           |                    |            |

## Problem Statement

The agent needs clear rules for when to escalate. Without defined triggers:
- Agent either escalates too aggressively (seller fatigue) or too conservatively (missed opportunities)
- No current way for agent managers to control escalation behavior without agent script changes
- Escalation reasons aren't tracked, so managers can't analyze patterns or tune behavior

## 3-Condition Escalation Model

All three conditions must be true for escalation to fire:

| # | Condition | Required? | Description |
| :---: | :--- | :---: | :--- |
| 1 | **Escalation trigger active** | Yes | One of the configured escalation topics was detected in the conversation. |
| 2 | **Lead info captured** | Yes | A lead/contact record exists. Agent has enough info to route (at minimum: name, email or phone). |
| 3 | **Qualification met** | Optional | Lead status is "hot" per qualification model. Only checked if qualification toggle is enabled in guided config. |

If condition 1 fires but condition 2 is not met, the agent continues the conversation and works to capture lead info before escalating. If condition 3 is enabled but not met, the agent continues qualifying before escalating.

## Escalation Topics

Predefined list of topics that can trigger escalation. Agent managers select active topics in guided config. Topics are global (not per-channel).

| Topic                          |   Detection   | Description                                                                                                                               |
| :----------------------------- | :-----------: | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Explicitly wants human**     | Deterministic | Prospect asks to speak with a person, requests human support, or expresses frustration with the agent.                                    |
| **Pricing intent**             | Deterministic | Prospect asks about pricing, discounts, contract terms, or cost-related questions that require seller input.                              |
| **High buying intent**         | Deterministic | Prospect shows strong purchase signals: comparing plans, asking about implementation timelines, requesting proposals.                     |
| **Known account match**        | Deterministic | Prospect's email domain or company matches an existing key account in CRM. Lookup against account records and support custom field check. |
| **Qualification Hot**          | Deterministic | Lead meets qualification criteria defined in qualification config.                                                                        |
| **Sensitive/compliance topic** | Deterministic | Prospect raises security, compliance, legal, or data handling questions that require human judgment.                                      |

Agent managers see this list in guided config and check which topics should trigger escalation for their agent.

## Qualification Toggle

When enabled in guided config, condition 3 requires the lead to be "hot" before escalation fires.

Qualification flow (see Real-Time Qualification PRD for full details):
1. Lite check runs on every inbound message
2. If lite check returns "hot", full qualification runs (N=1 - single decisive check)
3. If full qualification confirms "hot" AND other conditions (1, 2) are met, escalation fires

When disabled, escalation fires as soon as conditions 1 and 2 are met. No qualification gate.

## Agent Behavior During Escalation

Once all conditions are met, the agent initiates a hard escalation:

1. **Agent announces escalation** to the prospect: "Let me connect you with a seller who can help with [topic]."
2. **Agent routes via Omni** using the configured omni flow (see Setup PRD)
3. **Agent holds** - on sync channels (web, voice), agent keeps the conversation warm while routing resolves. On async channels (email, SMS, WhatsApp), agent does not need to hold.
4. **Routing resolves** - seller accepts via Omni. Agent exits the conversation. (See Runtime PRD for details.)
5. **Routing fails** - no seller accepts within SLA. Agent falls back: offers to book a meeting or collect contact info for follow-up. (See Runtime PRD for fallback flow.)

The agent does NOT continue engaging the prospect on the escalation topic after announcing escalation. It waits for routing to resolve.

## Requirements

| Priority | Requirement                        | Acceptance Criteria                                                                                                          | Notes                                           |
| :------: | :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- |
|    P0    | **3-condition model**              | Escalation only fires when all active conditions are met. Agent continues conversation if conditions 1 or 2 are not yet met. | Core escalation logic.                          |
|    P0    | **Configurable escalation topics** | Agent manager can select/deselect topics from predefined list in guided config.                                              | Topics are global, not per-channel.             |
|    P0    | **Deterministic topic detection**  | Agent detects configured topics via deterministic utterance matching during conversation. Detection works across all channels. | Topic detection is deterministic-only.           |
|    P0    | **Deterministic account match**    | Agent checks prospect email/company against CRM accounts.                                                                    | Eg: Gold Account                                |
|    P0    | **Prospect info prerequisite**     | Escalation cannot fire without a lead/contact/person account record. Agent captures info before escalating.                  | Prevents routing without identifiable prospect. |
|    P0    | **Escalation reason tracking**     | Each escalation records which topic(s) triggered it. Visible in reporting and Omni Supervisor.                               | Required for manager analytics.                 |
|    P0    | **Qualification toggle**           | When enabled, lead must be "hot" before escalation. Toggle in guided config.                                                 | See Qualification PRD.                          |
|    P1    | **Agent hold behavior (sync)**     | On web/voice, agent keeps conversation warm during routing. No dead air.                                                     | Agent can share context about what's happening. |
| Deferred | **Custom escalation topics**       | Agent managers define their own topics beyond the predefined list.                                                           | 266+.                                           |
| Deferred | **Per-channel topic overrides**    | Different topics active for different channels.                                                                              | 266+. Currently global.                         |

## Steel Threads

### 1. Prospect triggers escalation on web chat

1. Prospect is chatting with agent on website about product features
2. Prospect asks: "Can I talk to someone about pricing for my team?"
3. Agent detects "Pricing intent" topic (deterministic). Condition 1 met.
4. Agent checks: lead record exists with name and email. Condition 2 met.
5. Qualification toggle is enabled. Agent checks: lite check returned "hot" on previous message, full qual confirmed. Condition 3 met.
6. All conditions met. Agent says: "Let me connect you with a seller who can walk you through pricing options."
7. Agent initiates Omni routing. Holds conversation warm while routing resolves.

### 2. Escalation blocked by missing lead info

1. Prospect on web chat asks: "I want to talk to a human."
2. Agent detects "Explicitly wants human" topic. Condition 1 met.
3. Agent checks: no lead record exists. Condition 2 not met.
4. Agent responds: "I'd be happy to connect you. Can I get your name and email first?"
5. Prospect provides info. Agent creates lead record. Condition 2 now met.
6. Qualification toggle disabled. Condition 3 not applicable.
7. Agent escalates.

### 3. Email escalation with qualification gate

1. Prospect sends email asking about enterprise security certifications
2. Agent detects "Sensitive/compliance topic". Condition 1 met.
3. Lead record exists (email correspondence). Condition 2 met.
4. Qualification toggle enabled. Lite check: lead is "warm", not "hot". Condition 3 not met.
5. Agent responds to the security question and continues qualifying the lead.
6. Next message: prospect mentions they're evaluating vendors for Q3 rollout. Lite check: "hot". Full qual confirms.
7. Condition 3 now met. Agent escalates via Omni routing.

## Open Questions

1. **Topic confidence threshold**: For deterministic topic matches, should confidence remain fixed (`0.75`) or become configurable?
2. **Multiple topics**: If multiple topics fire simultaneously, which one is recorded as the escalation reason? All of them? Primary one?
3. **Re-escalation**: If a prospect was previously escalated and the seller wasn't available, should the same topic trigger escalation again in a follow-up conversation?

## Utterance Mapping (Deterministic Mode)

The agent uses deterministic utterance matching for topic detection.

The 3-condition model still applies:
1. Escalation topic active (from utterance map)
2. Lead info captured
3. Qualification gate (if enabled)

### Single-Word Utterance Map (for quick testing)

| Utterance | Escalation Topic | Use Case ID | Escalation Type | Priority |
| :-- | :-- | :-- | :-- | :--: |
| `human` | Explicitly wants human | live-escalation-notifications | webchat-live | P0 |
| `pricing` | Pricing intent | live-escalation-notifications | webchat-live | P0 |
| `quote` | Pricing intent | live-escalation-notifications | webchat-live | P0 |
| `buy` | High buying intent | live-escalation-notifications | webchat-live | P0 |
| `meeting` | High buying intent | meeting-booked-handoff | webchat-live | P0 |
| `knownlead` | Known account match | soft-escalation | webchat-live | P0 |
| `timeline` | High buying intent | live-escalation-notifications | webchat-live | P1 |
| `security` | Sensitive/compliance topic | async-escalation-notification | email-async | P0 |
| `compliance` | Sensitive/compliance topic | async-escalation-notification | email-async | P0 |
| `legal` | Sensitive/compliance topic | async-escalation-notification | email-async | P1 |
| `account` | Known account match | async-escalation-notification | email-async | P1 |
| `hot` | Qualification Hot | qualified-handoff | webchat-live | P1 |

### Matching Policy

- Normalize input (lowercase, punctuation removed).
- Match if utterance token exists in user message.
- If multiple utterances match, all matched topics are recorded (deduplicated).
- If no utterance matches, no topic is activated.

### Audit + Telemetry

On deterministic match, record:
- `reason_code: topic_trigger_active`
- `matched_utterance: <utterance>`
- `matched_topic: <topic>`
- `confidence: 0.75` (fixed deterministic confidence)

### Notes

- This map is used for demo reliability and quick QA testing.
- Production behavior in this prototype is deterministic-only.

## Dependencies

| Dependency                 | Owner                | Status | Notes                               |
| :------------------------- | :------------------- | :----- | :---------------------------------- |
| Escalation setup & routing | Tyler (PRD 1)        | Draft  | Topics configured in guided config. |
| Real-Time Qualification    | Tyler (separate PRD) | Draft  | Lite check + full qual model.       |

## Out of Scope

- Setup and routing configuration (see Setup & Routing Config PRD)
- Post-escalation seller/prospect/manager experience (see Runtime PRD)
- Takeover / soft escalation (see Takeover PRD)
- Cancel outreach mechanics (see Cancel Outreach PRD)
- Cross-channel handoff (see Cross-Channel Handoff PRD)

## Related PRDs

- [264 PRD] Escalation Setup & Routing Configuration
- [264 PRD] Escalation Runtime & Monitoring
- [264 PRD] Takeover
- [264 PRD] Real-Time Qualification
- [264 PRD] Cancel Future Outreach on Agent

---

## Change Log

### 2026-04-27
- Initial draft. Split from monolithic Live Escalations PRD.
- Defined 3-condition escalation model, predefined topic list, qualification toggle.
- Categorized topics as deterministic-detected.
