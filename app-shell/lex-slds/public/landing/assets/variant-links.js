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
    document.querySelectorAll('a[data-variant-cta]').forEach((a) => {
        const app = a.getAttribute('data-app') || 'starter';
        // Deep-link into the variant-aware onboarding page inside the app.
        // Router uses pathname-based pushState in dev/build; hash mode is
        // only for build:preview static hosting, which this experiment
        // doesn't use.
        a.href = `/${app}/onboarding?variant=${encodeURIComponent(variant)}`;
    });
})();
