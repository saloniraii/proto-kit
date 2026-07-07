# Stage 2 quality report — use-fictitious-data

- Project: `proto-test-5`
- Generated: 2026-07-07T18:32:50.680Z

---

The edits require write permission, which hasn't been granted yet. Rather than retry blindly, here's exactly what I plan to change so you can approve. **These are the only surfaces using the cliché placeholder companies/people that the fictitious-data policy flags as unsafe** (Acme, Globex, Cyberdyne, Initech, Umbrella, TechCorp, Jane Smith). Everything else in the prototype already uses safe roster data (Carmen Vega, Lee Hao, etc.).

I'll swap them for curated names from the fictitious-data repository, keeping the demo narrative internally consistent:

**`src/App.tsx`**
- `Acme Inc` → `Altitude Bankers` (workspace + Carmen's company)
- `cvega@acmeinc.com` → `cvega@altitudebankers.com`
- `workspaceName="Acme Inc"` → `"Altitude Bankers"`

**`src/components/slackbot-conversation-view/slackbot-conversation-view.tsx`**
- Pipeline: `Acme Corp`→`East Group`, `Globex Inc`→`Bay Information Materials`, `Initech`→`University Hospital`, `Umbrella Ltd`→`Horizon Home Care`, `Cyberdyne`→`McBride Media Group`; lead names kept from roster (Carmen Vega, Alex Rivera→`Marcos López`, Priya Nair→`Geeta Joshi`, James Wu→`Faisal Hasan`, Maria Santos→`Sara Parras`, David Kim→`Rahul Khanna`)
- Accounts + Account Brief: `Acme Corp`→`East Group`, decision-makers `Jane Smith — VP of Sales`→`Sara Parras`, `Marcus Lee — CTO`→`Rahul Khanna`
- Email draft: `jane.smith@acmecorp.com`→`sparras@eastgrp.com`, subject/body `Acme Corp`→`East Group`, `Jane`→`Sara`
- Input placeholders (`e.g. Acme Corp`, `e.g. Jane Smith`, `jane@acme.com`) → neutral roster-style examples
- `Company="Acme Inc"` in the lead card → `Altitude Bankers`

**`src/components/skillsbot-conversation-view/skillsbot-conversation-view.tsx`** — no company placeholders (only Carmen Vega/Slackbot); no change needed.

**`src/components/today-view/today-view.tsx`**
- `Follow up on Acme deal pricing`→`East Group`; `New lead assigned: TechCorp Inc`→`McBride Media Group`; `Deal update: Globex closing tomorrow` + summary→`Bay Information Materials`

**`src/components/top-nav/search.tsx`, `top-nav.tsx`, `client/client.tsx`** — default `teamName`/`workspaceName = 'Acme Inc'` → `'Altitude Bankers'`

Want me to proceed with these edits? If so, approving the write permission (or flipping on auto-accept-edits) will let me apply them all in one pass.
