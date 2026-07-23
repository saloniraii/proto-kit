/*
 * proto-kit preview banner — hover-reveal navigation chrome over a live shell.
 *
 * WHAT THIS IS
 *   A dependency-free script injected into each published app-shell's
 *   index.html by publish-preview.md (after the shell's dist/ is rsynced in).
 *   It overlays a slim top bar that is HIDDEN by default and slides down when
 *   the pointer reaches the top edge of the viewport (or on keyboard focus).
 *   The live prototype keeps the full viewport; the bar costs zero layout
 *   space until summoned.
 *
 * WHY NOT AN IFRAME
 *   The rev page tells users to "click into a shell, then copy the URL to
 *   share one specific screen — the inner prototype preserves deep links."
 *   An iframe would freeze the address bar on the wrapper and break that.
 *   This injects into the shell's own document instead, so deep links stay
 *   native. All markup lives in a Shadow DOM so the shell's CSS (SLDS,
 *   Tailwind, …) and the bar cannot bleed into each other.
 *
 * CONTEXT DISCOVERY
 *   The script derives the site root from its OWN url (…/_assets/…), not from
 *   location.pathname — so it stays correct even while the shell's SPA router
 *   rewrites the hash/path. From the site root it reads:
 *     <root>/<project>/manifest.json   → the rev list (version swapper)
 */
(function () {
  "use strict";
  if (window.__protoKitBanner) return; // guard double-inject
  window.__protoKitBanner = true;

  // --- Resolve site root + our own context from the script URL --------------
  var scriptEl =
    document.currentScript ||
    (function () {
      var s = document.querySelectorAll('script[src*="proto-kit-banner.js"]');
      return s[s.length - 1] || null;
    })();
  if (!scriptEl) return;

  var assetsUrl = new URL(scriptEl.getAttribute("src"), document.baseURI); // …/_assets/proto-kit-banner.js
  var ROOT = new URL("../", assetsUrl.href.replace(/[^/]*$/, "")); // strip filename → _assets/ → root

  // path of THIS shell relative to site root → [project, rev, shell]
  var rootPath = ROOT.pathname.replace(/\/+$/, "");
  var here = location.pathname;
  var rel = here.indexOf(rootPath) === 0 ? here.slice(rootPath.length) : here;
  var seg = rel.split("/").filter(Boolean); // e.g. ["dvs-demo","base","lex-slds"]
  var PROJECT = seg[0] || "";
  var REV = seg[1] || "";
  var SHELL = seg[2] || "";

  var projHref = new URL(PROJECT + "/", ROOT).href;
  var projManifestUrl = new URL(PROJECT + "/manifest.json", ROOT).href;
  var revManifestUrl = new URL(PROJECT + "/" + REV + "/manifest.json", ROOT).href;

  // --- Shadow host ----------------------------------------------------------
  var host = document.createElement("div");
  host.id = "proto-kit-banner-host";
  // Sit above essentially everything a shell might stack.
  host.style.cssText = "all:initial;position:fixed;top:0;left:0;right:0;z-index:2147483647;";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.innerHTML =
    '<style>' +
    ':host,*{box-sizing:border-box;}' +
    '.wrap{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.4;}' +
    /* hover trigger strip pinned to the very top edge */
    '.trigger{position:fixed;top:0;left:0;right:0;height:10px;}' +
    /* discoverability handle — a subtle tab peeking at top-center */
    '.handle{position:fixed;top:0;left:50%;transform:translateX(-50%);height:4px;width:72px;' +
    'background:rgba(107,140,255,0.8);border-radius:0 0 8px 8px;opacity:.6;transition:opacity .2s,height .2s;cursor:pointer;}' +
    '.handle:hover{opacity:1;height:6px;}' +
    /* the bar itself, translated out of view until revealed */
    '.bar{position:fixed;top:0;left:0;right:0;display:flex;align-items:center;gap:16px;' +
    'padding:12px 24px;min-height:52px;background:rgba(26,31,58,0.95);color:#fff;' +
    'backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);' +
    'border-bottom:1px solid rgba(255,255,255,0.15);' +
    'box-shadow:0 4px 12px rgba(0,0,0,.35);' +
    'transform:translateY(-100%);transition:transform ' + (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") + ';}' +
    ':host(.open) .bar,.bar:focus-within{transform:translateY(0);}' +
    ':host(.open) .handle{opacity:0;pointer-events:none;}' +
    '.brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;color:#fff;white-space:nowrap;text-transform:uppercase;letter-spacing:0.02em;}' +
    '.brand svg{width:18px;height:18px;display:block;}' +
    '.crumb{display:flex;align-items:center;gap:8px;color:rgba(255,255,255,0.7);min-width:0;font-size:13px;}' +
    '.crumb a{color:rgba(255,255,255,0.85);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px;transition:color .2s;}' +
    '.crumb a:hover{color:#fff;text-decoration:none;}' +
    '.crumb .sep{color:rgba(255,255,255,0.4);}' +
    '.crumb .here{color:#fff;font-weight:600;white-space:nowrap;}' +
    '.spacer{flex:1 1 auto;}' +
    /* surface switcher — segmented tabs with a sliding "thumb" behind them */
    '.surfaces{position:relative;display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:10px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);}' +
    '.surfaces[hidden]{display:none;}' +
    // the moving white pill; positioned/sized in JS. Transition is OFF until
    // the switcher has placed it once (class .animate) so the initial paint
    // doesn't slide in from the left.
    '.surfaces .thumb{position:absolute;top:3px;bottom:3px;left:0;width:0;border-radius:7px;background:rgba(107,140,255,0.3);border:1px solid rgba(107,140,255,0.5);' +
    'transform:translateX(0);z-index:0;pointer-events:none;}' +
    '.surfaces.animate .thumb{transition:transform ' + (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") + ',width ' + (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") + ';}' +
    '.surfaces a{position:relative;z-index:1;padding:6px 14px;border-radius:7px;color:rgba(255,255,255,0.7);text-decoration:none;font-weight:600;white-space:nowrap;line-height:1.4;transition:color .2s;}' +
    '.surfaces a:hover{color:#fff;}' +
    '.surfaces a.current{color:#fff;cursor:default;}' +
    '.surfaces a.current:hover{color:#fff;}' +
    /* dropdowns */
    '.menu{position:relative;}' +
    '.menu[hidden]{display:none;}' +
    '.menu>button{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:8px;' +
    'border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s;backdrop-filter:blur(8px);}' +
    '.menu>button:hover{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.3);}' +
    '.menu>button .chev{font-size:10px;color:rgba(255,255,255,0.6);}' +
    '.pop{position:absolute;top:calc(100% + 6px);right:0;min-width:230px;max-height:70vh;overflow:auto;' +
    'background:#fff;color:#16191d;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.28);padding:6px;display:none;}' +
    '.menu.open .pop{display:block;}' +
    '.pop a,.pop .opt{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:6px;' +
    'color:#16191d;text-decoration:none;cursor:pointer;}' +
    '.pop a:hover,.pop .opt:hover{background:#eef1fb;}' +
    '.pop .opt.current{color:#5b6bd6;font-weight:600;}' +
    '.pop .opt .tag{font-size:10px;color:#858f9c;}' +
    '.pop .opt.current .tag{color:#5b6bd6;}' +
    /* draft = a rev that exists but has no published preview yet (local only) */
    '.pop .opt.draft{color:#9aa3ad;cursor:help;}' +
    '.pop .opt.draft:hover{background:#f6f7f9;}' +
    '.pop .opt.draft .tag{color:#b6bcc6;font-style:italic;}' +
    '.pop .draftmsg{display:none;margin:2px 6px 6px;padding:9px 11px;border-radius:6px;' +
    'background:#fff7e6;border:1px solid #f2e2b8;color:#7a5b1e;font-size:12px;line-height:1.45;}' +
    '.pop .draftmsg.show{display:block;}' +
    '.pop .draftmsg code{background:#f0e6cd;border-radius:3px;padding:1px 5px;font-size:11px;color:#5c451a;}' +
    '@media (max-width:640px){.crumb a{max-width:90px;}.brand span{display:none;}}' +
    '</style>' +
    '<div class="wrap">' +
    '<div class="trigger"></div>' +
    '<div class="handle" title="proto-kit preview navigation"></div>' +
    '<div class="bar" role="toolbar" aria-label="proto-kit preview navigation">' +
    '<span class="brand">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="9" width="14" height="11" rx="2.5" fill="#5b6bd6" opacity=".35"/><rect x="5" y="6" width="14" height="11" rx="2.5" fill="#5b6bd6" opacity=".65"/><rect x="8" y="3" width="14" height="11" rx="2.5" fill="#8b97ea"/></svg>' +
    '<span>proto-kit</span></span>' +
    '<nav class="crumb" aria-label="Breadcrumb">' +
    '<a href="' + ROOT.href + '">all</a><span class="sep">/</span>' +
    '<a href="' + projHref + '" id="pk-proj">' + esc(PROJECT) + '</a><span class="sep">/</span>' +
    '<span class="here" id="pk-rev">' + esc(REV) + '</span></nav>' +
    '<span class="spacer"></span>' +
    // Surface switcher — segmented tabs, one per published shell of this rev.
    // Hidden until populated (a rev with a single shell shows nothing).
    '<div class="surfaces" id="pk-surfaces" role="group" aria-label="Switch surface" hidden></div>' +
    '<div class="menu" id="pk-ver"><button type="button" aria-haspopup="true" aria-expanded="false">' +
    'Version <span class="chev">▾</span></button><div class="pop" role="menu"></div></div>' +
    '</div></div>';

  (document.body || document.documentElement).appendChild(host);

  // --- Reveal / hide behavior ----------------------------------------------
  var hideTimer = null;
  function open() { clearTimeout(hideTimer); host.classList.add("open"); }
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (!anyMenuOpen()) host.classList.remove("open");
    }, 260);
  }
  var trigger = root.querySelector(".trigger");
  var handle = root.querySelector(".handle");
  var bar = root.querySelector(".bar");
  trigger.addEventListener("mouseenter", open);
  handle.addEventListener("mouseenter", open);
  handle.addEventListener("click", open);
  bar.addEventListener("mouseenter", open);
  bar.addEventListener("mouseleave", scheduleHide);
  // keyboard: focusing anything in the bar reveals it (also handled by :focus-within)
  bar.addEventListener("focusin", open);
  bar.addEventListener("focusout", scheduleHide);

  // --- Dropdown menus -------------------------------------------------------
  var menus = Array.prototype.slice.call(root.querySelectorAll(".menu"));
  function anyMenuOpen() { return menus.some(function (m) { return m.classList.contains("open"); }); }
  function closeMenus(except) {
    menus.forEach(function (m) {
      if (m === except) return;
      m.classList.remove("open");
      m.querySelector("button").setAttribute("aria-expanded", "false");
    });
  }
  menus.forEach(function (m) {
    var btn = m.querySelector("button");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !m.classList.contains("open");
      closeMenus(m);
      m.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      open();
    });
  });
  root.addEventListener("click", function () { closeMenus(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenus(null); scheduleHide(); }
  });

  // --- Populate version swapper from the project manifest -------------------
  var verMenu = root.querySelector("#pk-ver");
  var verPop = root.querySelector("#pk-ver .pop");

  fetchJson(projManifestUrl).then(function (pm) {
    var revs = (pm && (pm.revs || pm.revisions)) || [];
    // Nothing to swap between when a project has 0 or 1 version — hide the whole
    // menu (mirrors the surface switcher's < 2 rule). A one-version project is
    // the common case for a brand-new project with only `base` published.
    if (revs.length < 2) { verMenu.hidden = true; return; }
    verPop.innerHTML = revs
      .map(function (r, i) {
        var name = r.name != null ? r.name : r.rev;
        var isBase = name === "base";
        var current = name === REV;
        // A rev with published === false exists (as a branch) but has no
        // built preview to open — render it disabled with a "draft" tag. The
        // real publish flow never emits published:false, so on the shared site
        // every rev is clickable; this path only lights up in the local harness.
        var draft = r.published === false;
        var tag = isBase ? "base" : current ? "current" : draft ? "draft" : "";
        if (draft) {
          // Clicking a draft toggles an inline note explaining why it can't be
          // opened and how to make it openable — rather than a dead no-op.
          var branch = r.branch ? esc(r.branch) : esc(name);
          return (
            '<div class="opt draft" role="button" tabindex="0" aria-expanded="false" data-draft="' + i + '">' +
            '<span>' + esc(name) + "</span>" +
            '<span class="tag">' + tag + "</span></div>" +
            '<div class="draftmsg" id="pk-draft-' + i + '">' +
            "This version hasn't been published yet, so there's no preview to open. " +
            'To view it, check out <code>' + branch + "</code> and publish a preview " +
            '(say <strong>"publish preview"</strong>).</div>'
          );
        }
        // keep the same shell if we can; the href is project-relative
        var href = new URL(PROJECT + "/" + name + "/" + SHELL + "/", ROOT).href;
        return (
          '<a class="opt' + (current ? " current" : "") + '" href="' + href + '"' +
          (current ? ' aria-current="true"' : "") + '>' +
          '<span>' + esc(name) + "</span>" +
          '<span class="tag">' + tag + "</span></a>"
        );
      })
      .join("");

    // Wire draft rows: click / Enter / Space toggles the sibling note.
    Array.prototype.forEach.call(verPop.querySelectorAll(".opt.draft"), function (el) {
      function toggle(e) {
        e.preventDefault();
        e.stopPropagation();
        var msg = verPop.querySelector("#pk-draft-" + el.getAttribute("data-draft"));
        if (!msg) return;
        var showing = msg.classList.toggle("show");
        el.setAttribute("aria-expanded", showing ? "true" : "false");
      }
      el.addEventListener("click", toggle);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") toggle(e);
      });
    });
  });

  // --- Populate surface switcher from the rev manifest ----------------------
  // One segmented tab per published (ok) shell of THIS rev. Data-driven: it
  // shows whatever shells the rev actually built — never a hardcoded surface
  // list — so a future shell (e.g. teams) appears automatically. Hidden when a
  // rev has 0–1 shells (nothing to switch between).
  var surfaces = root.querySelector("#pk-surfaces");

  fetchJson(revManifestUrl).then(function (rm) {
    var shells = (rm && rm.shells || []).filter(function (s) { return s.ok !== false; });
    if (shells.length < 2) return; // nothing to switch → leave hidden
    surfaces.innerHTML =
      '<span class="thumb"></span>' +
      shells
        .map(function (s) {
          var path = s.path || (s.id + "/");
          var id = path.replace(/\/+$/, "") || s.id;
          var current = id === SHELL;
          var href = new URL(PROJECT + "/" + REV + "/" + path, ROOT).href;
          return (
            '<a href="' + href + '"' +
            (current ? ' class="current" aria-current="true"' : "") + '>' +
            esc(s.label || s.id) + "</a>"
          );
        })
        .join("");
    surfaces.hidden = false;

    var thumb = surfaces.querySelector(".thumb");
    // Slide the white thumb under a given tab <a>. Positions are relative to
    // the .surfaces box (offsetLeft already accounts for its 2px padding).
    function moveThumb(a) {
      thumb.style.width = a.offsetWidth + "px";
      thumb.style.transform = "translateX(" + a.offsetLeft + "px)";
    }
    var currentTab = surfaces.querySelector("a.current") || surfaces.querySelector("a");
    moveThumb(currentTab); // initial placement — no transition yet
    // Enable the slide transition only after the first placement paints, so the
    // thumb doesn't animate in from the left on load.
    requestAnimationFrame(function () { surfaces.classList.add("animate"); });

    // Clicking a (non-current) surface: slide the thumb to it, then navigate
    // once the slide finishes — a full page load follows (separate built app),
    // and the new page paints with the thumb already resting under its tab.
    Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (a) {
      a.addEventListener("click", function (e) {
        if (a.classList.contains("current")) { e.preventDefault(); return; }
        e.preventDefault();
        Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (x) { x.classList.remove("current"); });
        moveThumb(a);
        var go = function () { location.href = a.href; };
        var done = false;
        var nav = function () { if (!done) { done = true; go(); } };
        thumb.addEventListener("transitionend", nav, { once: true });
        setTimeout(nav, reduce ? 0 : 300); // fallback if transitionend doesn't fire
      });
    });
  });

  // --- helpers --------------------------------------------------------------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fetchJson(url) {
    return fetch(url, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
})();
