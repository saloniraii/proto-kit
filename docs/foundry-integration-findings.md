# Experience Foundry — integration findings

Notes gathered while building and test-running the **Post to Foundry** flow
([docs/workflows/post-to-foundry.md](workflows/post-to-foundry.md)) against a real project
(`p/justins-demo-env`, 2026-07-21). Two audiences:

- **§1 — For the Foundry team.** Gaps/requests surfaced by driving the real `/new` form via Quick Fill.
- **§2 — Known limits of the proto-kit flow.** What the flow can and can't fill, and why — so we don't
  keep re-discovering the same walls.

---

## 1. For the Foundry team

### 1.1 Quick Fill worked well — and the enum mapping was accurate

Pasting a proto-kit-generated JSON into **Quick Fill with AI → Step 2** auto-filled title,
description, prototype link, clouds, category, surface, design status, and a role-tagged contributor
with **no parse errors**. Every enum value we guessed mapped to the right option
(`platform`→Platform, `slack`→Slack, `sales`→Sales Cloud, `Vision`, `Lightning`, `First Draft`,
`contributors.design`→DESIGN role chip). The published schema/prompt is a genuinely good integration
surface — thank you for shipping it.

### 1.2 Gaps / requests

| # | Gap observed | Impact | Suggested ask |
|---|---|---|---|
| G1 | **No "Demo" category.** Category is fixed to Release \| Vision. Users running demo/sandbox environments (a common proto-kit case) have no natural fit and land on "Vision" by elimination. | Miscategorized gallery entries; "Vision" gets diluted. | Consider a **Demo** (or **Sandbox**/**Prototype**) category, or document that demos → Vision. |
| G2 | **Surface is single-select**, but real prototypes often span surfaces (this demo enables Lightning + Slack + Teams shells). We had to pick one "primary." | Multi-surface work is under-represented; filtering misses it. | Allow **multi-select Surface**, or add an explicit "Cross-surface" value. |
| G3 | **Images are required and upload-only** (no URL-by-reference in the UI, and `imageUrls` in the schema only takes URLs we rarely have). Prototypes hosted on git.soma Pages are **behind corp SSO**, so neither a human nor a tool can hand Foundry a fetchable image URL for them. *(proto-kit now works around this by capturing a cover from the local dev server and having the user drag the file in — see §2 — but the upload stays manual.)* | Every post needs a manual screenshot upload; can't be fully automated. | Support **pulling a cover frame from the prototype URL server-side**, or accept an authenticated git.soma image ref, or make image optional for `category: Vision`/`Demo`. |
| G4 | **`jobPerformers` unknowns are silently dropped on import** (per the Quick Fill prompt's own rules). A generator can't know the gallery's taxonomy, so good-faith guesses vanish with no feedback. **Confirmed live 2026-07-21:** sent `["Designer","PM"]`; both were dropped and the field rendered empty, with no warning. (Free-text `topics` in the same paste were kept — so the drop is taxonomy-specific.) | Personas silently missing; user thinks they set them. | **Return which values were dropped**, or expose the Job Performer taxonomy (even a static list) so tools can map to it. |
| G5 | **Two visible form fields aren't in the Quick Fill schema:** *Jobs to be Done* and *Impact*. So they can never be pre-filled via Quick Fill and must be typed manually every time. | Partial autofill; users may not notice the omission. | Add `jobsToBeDone` and `impact` keys to the Quick Fill schema. |
| G6 | **No confirmed update/edit path.** The API exposes `PUT /api/projects/<id>` (full replace), but there's no confirmed Quick-Fill-style paste on the entry detail page. | Updating a gallery entry from a tool is create-only today; edits are manual. | Confirm/expose a Quick-Fill paste on the **edit** path too, so update-mode can reuse the JSON. |
| G7 | **Deployed app is ahead of the repo of record** (`kmanupati/experience-foundry` `main` still has the old 7-fixed-link form, no Quick Fill). Tools that read the repo build the wrong contract. | Integrators design against stale source. | Keep the public repo (or a published schema endpoint) in sync with the deploy. |
| G8 | **`imageUrls`-by-URL is unusable for SSO-gated (git.soma Pages) images.** The schema accepts image *URLs*, not file bytes — but proto-kit's previews (and any image served from `git.soma.salesforce.com`) sit behind interactive Salesforce SSO. **Confirmed live 2026-07-21:** pasting a real published PNG URL into `imageUrls` produced the toast **"Successfully loaded 0 of 1 images. Some URLs were invalid,"** and the Images area stayed empty. (Foundry *does* attempt a client-side load and reports back — but the browser fetch of an SSO host returns the SAML login page, i.e. HTML, not a valid image; `curl` shows the same: `200` + `content-type: text/html`, ~33KB.) So the field mechanism works, but no git.soma URL can satisfy it. This is why cover images stay a **file upload** (§2), not a URL. | Cover-image automation is blocked; `imageUrls` can't be used for internal previews. | Accept an **uploaded file via the Quick Fill paste path** (base64 or multipart), or provide **non-SSO image hosting** Foundry can fetch. Either unlocks fully-automated covers. |

---

## 2. Known limits of the proto-kit flow (why some fields stay manual)

The flow **assembles a Quick Fill JSON from proto-kit data and hands it off**; the user pastes it,
adds an image, and publishes. It deliberately does **not** submit. Confirmed limits:

- **No headless submission, and no screenshot of the *published* preview.** Both Foundry *and* the
  git.soma Pages previews sit behind Salesforce SSO. A headless browser has no SSO session, so:
  - It can't POST to Foundry (the designed reason the flow hands off instead of submitting).
  - It **can't screenshot the published preview** — a fresh headless Chrome hitting the preview URL
    gets the **GitHub Enterprise SAML sign-in page**, not the prototype. (Verified 2026-07-21: `curl`
    returns 200 only because the human's shell has a session cookie; headless does not.)
- **Cover images ARE captured — from the local dev server, not the published preview.** The flow starts
  `npm run dev` (unauthenticated `localhost`, no SSO wall), captures a headless-Chrome screenshot of a
  user-chosen screen to `docs/foundry-assets/<project>/cover.png` (tracked), and the user drags that
  file into Foundry's uploader. Verified 2026-07-21 that headless capture of a JS-rendered localhost
  page produces the real post-render UI (not a "loading…" frame) with `--virtual-time-budget`. The
  *upload* stays manual (Foundry is upload-only; `imageUrls` stays `[]`) — ties to G3.
- **Fields the flow fills automatically** (from `project.yaml` + git + `gh-pages`): `title`,
  `description`, `visibility`, `links.prototype` (project-branch `base` preview), `contributors`
  (git identity → best-guess role), plus any `links.*` matched from `artifacts[]`.
- **Fields the flow asks for** (not inferable): `clouds`, `category` (+`release`), `surface`,
  `designStatus`, `jobPerformers`.
- **Fields the flow leaves for the browser**: **Jobs to be Done** and **Impact** (G5, not in the
  schema), and any rich-text (`openItems`/`validationStatus`) the user wants to add. The **cover
  image** is captured for the user (above) but uploaded by hand (G3).
- **Enum discipline:** the flow only emits values from Foundry's fixed enums; user language that isn't
  on-list (e.g. "Demo" category, "all surfaces") is mapped to the nearest valid value **and the user
  is told why** — never invented, since Quick Fill drops/rejects off-list values.

_Last updated: 2026-07-21, from a create-mode test run on `p/justins-demo-env`._
