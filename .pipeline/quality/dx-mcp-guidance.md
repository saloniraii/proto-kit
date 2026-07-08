# Stage 2 quality report — dx-mcp-guidance

- Project: `try-with-soma`
- Generated: 2026-07-08T22:00:33.402Z

---

The DX MCP tools (`run_code_analyzer`, `guide_lwc_best_practices`, `guide_component_accessibility`) require permission approval that wasn't granted — I got a permission error rather than an auth error. I won't keep retrying the same call. 

Two things I need from you:
1. **Approve tool permissions** for the Salesforce DX MCP tools (`run_code_analyzer`, `guide_lwc_best_practices`, `guide_component_accessibility`) when the prompt appears, or let me know if you want to grant them via settings first.
2. Separately, the session start hook flagged that several other MCP servers (codesearch, docsearch, gus, git-soma) are **not authenticated** — that's unrelated to this permission issue and would need `/salesforce-trust-foundations:mcp-auth` if you want those working too.

Want me to retry the DX tool calls now (in case you approve them when prompted), or would you prefer I do a manual best-practices/accessibility review of the LWC components in `app-shell/app/src/modules/` without the DX tools, and report which specific tool calls were skipped due to missing permission?
