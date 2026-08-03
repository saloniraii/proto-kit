// Rewrites all [data-variant-cta] anchors so their href carries the current
// variant id into the lex-slds shell as `?variant=N`. The shell reads this
// on first-run and drives variant-specific onboarding copy.
//
// Pages declare their variant via <meta name="smb-variant" content="N">
// (index page omits this meta and links to each variant page directly).

(function () {
    const meta = document.querySelector('meta[name="smb-variant"]');
    if (!meta) return;
    const variant = meta.getAttribute('content');
    if (!variant) return;

    // The lex-slds shell is served at the site root (Vite dev + build).
    // Landing pages live under /landing/, so we point back to '/'.
    // Point every CTA at the shell root with ?variant=N. The shell reads
    // the query on boot and drives the variant-specific onboarding page
    // from there. This shape works in both dev (pathname routing) and
    // build:preview (hash routing) — we never write router URLs here,
    // so the routing-mode difference stays inside the shell.
    document.querySelectorAll('a[data-variant-cta]').forEach((a) => {
        a.href = `../?variant=${encodeURIComponent(variant)}`;
    });
})();
