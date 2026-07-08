# Origin Story Mockup Content
## Sample Project: Mobile Case Triage for Service Cloud

---

### Header / Glanceable Summary
(This is what appears first via progressive disclosure from the Context Bar)

**Mobile Case Triage**
Service Cloud · Mobile · Release work
Status: Validated
Team: Sarah Chen, Marcus Webb, Priya Patel
Last updated: 3 days ago

---

### Full Story View

---

#### Problem

Service agents working in the field have no efficient way to triage incoming cases from their phone. The current mobile experience mirrors the desktop layout, which means agents scroll through dense record views on a 6-inch screen. High-priority cases get buried. Average time-to-first-response for mobile agents is 4.2x slower than desktop agents.

**Source:** Q3 2025 Service Cloud mobile usage data, UXR field study (Dallas, Atlanta)

---

#### Goals

- Reduce mobile time-to-first-response by 50%
- Enable agents to triage, prioritize, and respond to cases without opening full record views
- Design for one-handed use in field conditions (standing, walking, intermittent connectivity)

---

#### Inspiration

- **Apple Mail triage gestures** — swipe-to-act patterns that let you process without opening
- **Tinder-style card stacking** — one item at a time, binary decisions, satisfying to clear
- **Linear mobile app** — compact issue cards with just enough context to decide next action
- **Field research insight:** "I just need to know three things: who, how urgent, and what they want." — Agent, Dallas site visit

---

#### What We Explored

**v1 — Compressed record view (discarded)**
Tried shrinking the desktop case layout to fit mobile. Tested with 3 agents. Feedback was consistent: "It's the same thing, just harder to read." No improvement in triage speed. Key learning: the problem isn't screen size, it's information architecture.

> [Static snapshot: v1 wireframe — compressed record view]

**v2 — Card stack with swipe actions (pivoted)**
Cases as swipeable cards. Swipe right to claim, left to skip, down to escalate. Agents loved the speed but struggled with cases that needed more context before deciding. The binary model broke down for ambiguous cases. Key learning: triage isn't always binary. Need a "peek" action.

> [Static snapshot: v2 prototype — card stack with swipe gestures]

**v3 — Card stack with expandable peek (current)**
Added a half-sheet "peek" that slides up to show case history, customer tier, and recent activity without leaving the stack. Triage speed stayed fast, and agents felt confident in their decisions. Testing showed 62% reduction in time-to-first-response vs. current mobile experience.

> [Static snapshot: v3 prototype — card stack with peek expanded]

---

#### Key Decisions

| Decision | What we chose | Why |
|----------|--------------|-----|
| One case at a time vs. scrollable list | One at a time | Forces a decision on each case. Agents said the list let them "skip and forget." |
| Swipe gestures vs. button taps | Swipe with button fallback | Faster for experienced agents, accessible for new ones. |
| How much context in the peek | Customer tier, case age, last 3 interactions, sentiment | Agents identified these as the four inputs they use to decide priority. Anything more slowed them down. |
| Offline behavior | Queue actions, sync when connected | Field agents hit dead zones regularly. Can't block triage on connectivity. |

---

#### Feedback

**Usability testing (6 agents, Austin)**
- 5/6 completed triage flow faster than current mobile experience
- "Peek" was the most-used feature: agents expanded it on 73% of cases
- One agent wanted the ability to batch-select multiple cases for escalation (logged as future consideration)
- Sentiment: "This actually respects that I'm on my phone, not at my desk."

**AI heuristic evaluation**
- Flow completion: 3 taps to triage a case (vs. 8 in current experience)
- Accessibility: swipe gestures flagged as needing VoiceOver alternative (addressed in v3.1)
- Edge case: 50+ case queue performance tested, no degradation

**Stakeholder feedback (Service Cloud PM)**
- "This changes the pitch for mobile service. We've never had a good answer for field agents."
- Requested exploration of supervisor view (can a manager see their team's triage queue?)

---

#### Contributors

- **Sarah Chen** — Lead designer
- **Marcus Webb** — Prototype engineering
- **Priya Patel** — UX research (field studies, usability sessions)
- **David Kim** — Service Cloud PM (stakeholder)

---

#### Status

Validated · Ready for engineering handoff

---

#### Version History

| Version | Date | Summary |
|---------|------|---------|
| v3.1 | Mar 8 | VoiceOver accessibility pass, offline queue refinements |
| v3 | Feb 22 | Added peek half-sheet, tested with agents |
| v2 | Feb 10 | Card stack with swipe actions, initial agent testing |
| v1 | Jan 28 | Compressed record view, initial exploration |

---

#### Auto-generated Sources

This Story was compiled from:
- 47 Cursor conversation logs (Jan 28 – Mar 8)
- Service Cloud Mobile PRD v2.1
- 12 prototype version snapshots
- UXR field study report (Dallas, Atlanta)
- 3 usability session recordings
- 1 AI heuristic evaluation report
