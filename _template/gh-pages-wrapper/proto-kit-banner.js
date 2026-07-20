/*
 * proto-kit preview banner — dependency-free navigation chrome over a live shell.
 *
 * WHAT THIS IS
 *   A dependency-free script injected into each published app-shell's
 *   index.html by publish-preview.md (after the shell's dist/ is rsynced in).
 *   Overlays a slim top bar hidden by default; summoned by a hotkey
 *   (Cmd/Ctrl+.) or keyboard focus. Costs zero layout space until summoned.
 *
 * ONE FILE, EVERY SHELL
 *   This file is the SINGLE canonical banner across every shell. Publishing
 *   copies it to <site>/_assets/proto-kit-banner.js and every shell page
 *   loads it via <script src="../../../_assets/proto-kit-banner.js">. Shells
 *   never vendor their own copy — a divergent copy would render a different
 *   surface on different shells, which is the exact confusion this replaces.
 *
 * COMPANION SURFACES
 *   The Comments button dispatches `commentsmodetoggle` — the same event
 *   proto-kit-comments.js (also in _assets/) listens for. When both files
 *   are loaded, the button drives the comment rail; when only the banner is
 *   loaded, the button is a no-op that still reflects state.
 *
 * WHY NOT AN IFRAME
 *   The rev page tells users to "click into a shell, then copy the URL to
 *   share one specific screen — the inner prototype preserves deep links."
 *   An iframe would freeze the address bar on the wrapper and break that.
 *   This injects into the shell's own document instead. All markup lives in
 *   a Shadow DOM so the shell's CSS (SLDS, Tailwind, …) and the bar cannot
 *   bleed into each other.
 *
 * CONTEXT DISCOVERY
 *   The script derives the site root from its OWN url (…/_assets/…), not from
 *   location.pathname — so it stays correct even while the shell's SPA router
 *   rewrites the hash/path. From the site root it reads:
 *     <root>/<project>/manifest.json         → the rev list (version swapper)
 *     <root>/<project>/<rev>/manifest.json   → the shell list (surface switcher)
 *
 * REVEAL MODEL
 *   Hotkey (Cmd/Ctrl+.) and keyboard focus only. Hover-reveal is behind a
 *   HOVER_REVEAL flag (default OFF) — flip it back if the summon model
 *   changes. The top edge stays empty when the user isn't summoning the bar.
 */
(function () {
  "use strict";
  if (window.__protoKitBanner) return; // guard double-inject
  window.__protoKitBanner = true;

  // Reveal model — hotkey + focus by default. Set true to add hover triggers
  // (top-edge strip + peeking handle). Kept as a single flag so the two
  // models can trade places without a rewrite.
  var HOVER_REVEAL = false;

  // --- Resolve site root + our own context from the script URL --------------
  var scriptEl =
    document.currentScript ||
    (function () {
      var s = document.querySelectorAll('script[src*="proto-kit-banner.js"]');
      return s[s.length - 1] || null;
    })();
  if (!scriptEl) return;

  var assetsUrl = new URL(scriptEl.getAttribute("src"), document.baseURI);
  // Strip the filename; the parent is _assets/ under a published site or the
  // current dir under local dev. `../` from _assets/ gives us site-root; in
  // the local-dev case it just walks one dir up, which is harmless because
  // HAS_CONTEXT gates the manifest fetches out anyway.
  var ROOT = new URL("../", assetsUrl.href.replace(/[^/]*$/, ""));

  var rootPath = ROOT.pathname.replace(/\/+$/, "");
  var here = location.pathname;
  var rel = here.indexOf(rootPath) === 0 ? here.slice(rootPath.length) : here;
  var seg = rel.split("/").filter(Boolean);
  var PROJECT = seg[0] || "";
  var REV = seg[1] || "";
  var SHELL = seg[2] || "";

  // Local-dev heuristic: only fetch manifests + show breadcrumb/switcher when
  // the path looks like a proto-kit publish path (…/project/rev/shell/).
  // Otherwise (Vite dev on /, GH Pages on /repo/) skip the fetches and hide
  // the breadcrumb; the bar still summons for the Comments button + brand.
  var HAS_CONTEXT = PROJECT !== "" && REV !== "" && SHELL !== "";

  var projHref = HAS_CONTEXT ? new URL(PROJECT + "/", ROOT).href : "";
  var projManifestUrl = HAS_CONTEXT
    ? new URL(PROJECT + "/manifest.json", ROOT).href
    : "";
  var revManifestUrl = HAS_CONTEXT
    ? new URL(PROJECT + "/" + REV + "/manifest.json", ROOT).href
    : "";

  // --- Shadow host ----------------------------------------------------------
  var host = document.createElement("div");
  host.id = "proto-kit-banner-host";
  host.style.cssText =
    "all:initial;position:fixed;top:0;left:0;right:0;z-index:2147483647;";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.innerHTML =
    '<style>' +
    ':host,*{box-sizing:border-box;}' +
    '.wrap{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.4;}' +
    /* hover trigger + handle — only rendered when HOVER_REVEAL is on */
    '.trigger{position:fixed;top:0;left:0;right:0;height:10px;}' +
    '.handle{position:fixed;top:0;left:50%;transform:translateX(-50%);height:5px;width:64px;' +
    'background:#5b6bd6;border-radius:0 0 6px 6px;opacity:.55;transition:opacity .15s,height .15s;cursor:pointer;}' +
    '.handle:hover{opacity:.9;height:7px;}' +
    '.bar{position:fixed;top:0;left:0;right:0;display:flex;align-items:center;gap:14px;' +
    'padding:8px 14px;min-height:44px;background:#1b1f2b;color:#eef0f6;' +
    'box-shadow:0 2px 10px rgba(0,0,0,.28);' +
    'transform:translateY(-100%);transition:transform ' +
    (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") +
    ';}' +
    ':host(.open) .bar,.bar:focus-within{transform:translateY(0);}' +
    ':host(.open) .handle{opacity:0;pointer-events:none;}' +
    '.brand{display:flex;align-items:center;gap:7px;font-weight:600;color:#fff;white-space:nowrap;}' +
    '.brand svg{width:16px;height:16px;display:block;}' +
    '.crumb{display:flex;align-items:center;gap:6px;color:#aeb6c9;min-width:0;font-size:12px;margin-left:14px;}' +
    '.crumb[hidden]{display:none;}' +
    '.crumb a{color:#cfd5e6;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px;}' +
    '.crumb a:hover{color:#fff;text-decoration:underline;}' +
    '.crumb .sep{color:#5b6478;}' +
    '.crumb .here{color:#fff;font-weight:400;white-space:nowrap;}' +
    '.spacer{flex:1 1 auto;}' +
    /* surface switcher — labels stay in one readable color; a 3px underline
       slides between them. The switcher stretches to fill the bar's full
       height (align-self:stretch overrides the bar's center alignment for
       this child only) so the underline can sit flush with the bar's
       bottom edge — no gap. Labels stay vertically centered via the inner
       align-items:center. Transition is OFF until first paint so the
       initial placement doesn't animate in from the left. */
    '.surfaces{position:relative;display:inline-flex;align-items:center;gap:4px;padding:0 4px;align-self:stretch;margin-block:-8px;}' +
    '.surfaces[hidden]{display:none;}' +
    '.surfaces .underline{position:absolute;left:0;bottom:0;height:3px;width:0;' +
    'background:#fff;border-radius:2px 2px 0 0;transform:translateX(0);pointer-events:none;}' +
    '.surfaces.animate .underline{transition:transform ' +
    (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") +
    ',width ' +
    (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") +
    ';}' +
    '.surfaces a{position:relative;padding:6px 10px;color:#eef0f6;text-decoration:none;' +
    'font-weight:600;white-space:nowrap;line-height:1.5;opacity:.75;transition:opacity .18s;}' +
    '.surfaces a:hover{opacity:1;}' +
    '.surfaces a.current{opacity:1;cursor:default;}' +
    /* action button (Comments toggle) — matches menu button styling. Left
       margin gives it clear separation from the switcher/Version group so
       the rightmost chrome doesn't jam up against the switcher's underline. */
    '.action{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:6px;margin-left:16px;' +
    'border:1px solid #333b4d;background:#232838;color:#eef0f6;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;}' +
    '.action:hover{background:#2c3243;}' +
    '.action.on{background:#5cc8a0;border-color:#5cc8a0;color:#fff;}' +
    '.action.on:hover{background:#6dd4ae;}' +
    '.action svg{width:14px;height:14px;display:block;}' +
    '.action .count{display:inline-flex;min-width:16px;height:16px;padding:0 4px;border-radius:8px;' +
    'background:#ff5c78;color:#fff;font-size:10px;font-weight:700;align-items:center;justify-content:center;}' +
    '.action .count[hidden]{display:none;}' +
    /* dropdowns */
    '.menu{position:relative;}' +
    '.menu[hidden]{display:none;}' +
    '.menu>button{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:6px;' +
    'border:1px solid #333b4d;background:#232838;color:#eef0f6;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;}' +
    '.menu>button:hover{background:#2c3243;}' +
    '.menu>button .chev{font-size:10px;color:#9aa3bd;}' +
    '.pop{position:absolute;top:calc(100% + 6px);right:0;min-width:230px;max-height:70vh;overflow:auto;' +
    'background:#fff;color:#16191d;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.28);padding:6px;display:none;}' +
    '.menu.open .pop{display:block;}' +
    '.pop a,.pop .opt{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:6px;' +
    'color:#16191d;text-decoration:none;cursor:pointer;}' +
    '.pop a:hover,.pop .opt:hover{background:#eef1fb;}' +
    '.pop .opt.current{color:#5b6bd6;font-weight:600;}' +
    '.pop .opt .tag{font-size:10px;color:#858f9c;}' +
    '.pop .opt.current .tag{color:#5b6bd6;}' +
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
    (HOVER_REVEAL
      ? '<div class="trigger"></div>' +
        '<div class="handle" title="proto-kit preview navigation"></div>'
      : '') +
    '<div class="bar" role="toolbar" aria-label="proto-kit preview navigation">' +
    '<span class="brand">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="9" width="14" height="11" rx="2.5" fill="#5b6bd6" opacity=".35"/><rect x="5" y="6" width="14" height="11" rx="2.5" fill="#5b6bd6" opacity=".65"/><rect x="8" y="3" width="14" height="11" rx="2.5" fill="#8b97ea"/></svg>' +
    '<span>proto-kit</span></span>' +
    (HAS_CONTEXT
      ? '<nav class="crumb" aria-label="Breadcrumb">' +
        '<a href="' + ROOT.href + '">all</a><span class="sep">/</span>' +
        '<a href="' + projHref + '" id="pk-proj">' + esc(PROJECT) + '</a><span class="sep">/</span>' +
        '<span class="here" id="pk-rev">' + esc(REV) + '</span></nav>'
      : '<nav class="crumb" aria-label="Breadcrumb" hidden></nav>') +
    '<span class="spacer"></span>' +
    '<div class="surfaces" id="pk-surfaces" role="group" aria-label="Switch surface" hidden></div>' +
    '<div class="menu" id="pk-ver" hidden><button type="button" aria-haspopup="true" aria-expanded="false">' +
    'Version <span class="chev">▾</span></button><div class="pop" role="menu"></div></div>' +
    // Comments toggle — last child so it anchors to the right edge of the
    // bar. Dispatches `commentsmodetoggle`, the same event
    // proto-kit-comments.js listens for. No-op if that surface isn't loaded.
    '<button type="button" class="action" id="pk-comments" aria-pressed="false" title="Toggle comments (c)">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '<span>Comments</span>' +
    '<span class="count" id="pk-comments-count" hidden>0</span>' +
    '</button>' +
    '</div></div>';

  (document.body || document.documentElement).appendChild(host);

  // --- Reveal / hide behavior ----------------------------------------------
  // Right-edge panels (comment rail, changelog) read --proto-banner-h to know
  // how far to duck down. Motion is coupled tightly to the bar so the panel's
  // top edge is always flush with the bar's bottom edge:
  //   • ON OPEN   → snap panel to 44 immediately. Bar slides down over it,
  //                 so the panel is already parked when the bar arrives.
  //   • ON CLOSE  → animate the panel from 44 → 0 IN LOCKSTEP with the bar's
  //                 220ms retract (same duration + curve). No gap opens up
  //                 mid-retract because both move together.
  var BAR_H = 44;
  var BAR_TRANSITION = "0.22s cubic-bezier(0.4, 0, 0.2, 1)";
  var rootStyle = document.documentElement.style;
  function setBannerHeight(h, animate) {
    rootStyle.setProperty("--proto-panel-transition", animate ? BAR_TRANSITION : "none");
    rootStyle.setProperty("--proto-banner-h", h + "px");
  }
  setBannerHeight(0, false);

  var LS_BANNER_OPEN = "proto-kit-banner/v1/open";
  var hideTimer = null;
  function open() {
    clearTimeout(hideTimer);
    host.classList.add("open");
    setBannerHeight(BAR_H, false); // snap: panel parks below the bar
    try { localStorage.setItem(LS_BANNER_OPEN, "true"); } catch (e) {}
  }
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (anyMenuOpen()) return;
      host.classList.remove("open");
      setBannerHeight(0, true);
      try { localStorage.setItem(LS_BANNER_OPEN, "false"); } catch (e) {}
    }, 260);
  }
  var bar = root.querySelector(".bar");
  // Keyboard focus always reveals — the bar is a toolbar, so Tab into it
  // should show it regardless of the hotkey/hover model.
  bar.addEventListener("focusin", open);
  bar.addEventListener("focusout", scheduleHide);
  if (HOVER_REVEAL) {
    var trigger = root.querySelector(".trigger");
    var handle = root.querySelector(".handle");
    trigger.addEventListener("mouseenter", open);
    handle.addEventListener("mouseenter", open);
    handle.addEventListener("click", open);
    bar.addEventListener("mouseenter", open);
    bar.addEventListener("mouseleave", scheduleHide);
  }

  // Global hotkey — Cmd/Ctrl+. — mirrors what proto-kit-comments.js already
  // listens for so both surfaces can toggle from the same shortcut. The
  // comments file no-ops the banner call when we're not loaded; we no-op the
  // comments call when it isn't. Either can ride alone.
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === ".") {
      e.preventDefault();
      if (host.classList.contains("open")) scheduleHide(); else open();
    }
  });

  // Public API — lets host chrome (its own hotkeys, launch buttons) drive
  // the bar without knowing about the Shadow DOM internals.
  window.protoKitBanner = {
    show: open,
    hide: scheduleHide,
    toggle: function () {
      if (host.classList.contains("open")) scheduleHide(); else open();
    },
  };

  // --- Dropdown menus -------------------------------------------------------
  var menus = Array.prototype.slice.call(root.querySelectorAll(".menu"));
  function anyMenuOpen() {
    return menus.some(function (m) { return m.classList.contains("open"); });
  }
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

  // --- Comments toggle ------------------------------------------------------
  // Bidirectional mirror with `commentsmodetoggle`: our click emits it, and
  // any other emitter (comments rail's own close, the `c` shortcut) updates
  // our visual state. A feedback-loop guard avoids re-emitting on the mirror
  // update.
  var COMMENTS_EVENT = "commentsmodetoggle";
  var COMMENTS_STORAGE_KEY = "proto-comments-mode";
  var commentsBtn = root.getElementById("pk-comments");
  var commentsCount = root.getElementById("pk-comments-count");

  function readCommentsMode() {
    try { return localStorage.getItem(COMMENTS_STORAGE_KEY) === "true"; }
    catch (e) { return false; }
  }
  function reflectCommentsMode(on) {
    commentsBtn.classList.toggle("on", !!on);
    commentsBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  reflectCommentsMode(readCommentsMode());

  commentsBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var next = !commentsBtn.classList.contains("on");
    reflectCommentsMode(next);
    window.dispatchEvent(new CustomEvent(COMMENTS_EVENT, {
      detail: { active: next },
    }));
  });

  window.addEventListener(COMMENTS_EVENT, function (e) {
    reflectCommentsMode(!!(e.detail && e.detail.active));
  });

  window.addEventListener("commentsunreadchange", function (e) {
    var n = Number(e.detail && e.detail.count) || 0;
    if (n > 0) {
      commentsCount.textContent = String(n);
      commentsCount.hidden = false;
    } else {
      commentsCount.hidden = true;
    }
  });

  // --- Version swapper (proto-kit publish context only) --------------------
  if (HAS_CONTEXT) {
    var verMenu = root.querySelector("#pk-ver");
    var verPop = root.querySelector("#pk-ver .pop");

    fetchJson(projManifestUrl).then(function (pm) {
      var revs = (pm && (pm.revs || pm.revisions)) || [];
      if (revs.length < 2) return;
      verMenu.hidden = false;
      verPop.innerHTML = revs
        .map(function (r, i) {
          var name = r.name != null ? r.name : r.rev;
          var isBase = name === "base";
          var current = name === REV;
          var draft = r.published === false;
          var tag = isBase ? "base" : current ? "current" : draft ? "draft" : "";
          if (draft) {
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
          var href = new URL(PROJECT + "/" + name + "/" + SHELL + "/", ROOT).href;
          return (
            '<a class="opt' + (current ? " current" : "") + '" href="' + href + '"' +
            (current ? ' aria-current="true"' : "") + '>' +
            '<span>' + esc(name) + "</span>" +
            '<span class="tag">' + tag + "</span></a>"
          );
        })
        .join("");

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

    // --- Surface switcher (proto-kit publish context only) -----------------
    var surfaces = root.querySelector("#pk-surfaces");
    fetchJson(revManifestUrl).then(function (rm) {
      var shells = (rm && rm.shells || []).filter(function (s) { return s.ok !== false; });
      if (shells.length < 2) return;
      surfaces.innerHTML =
        '<span class="underline"></span>' +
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

      var underline = surfaces.querySelector(".underline");
      // Position the underline under a tab. offsetLeft/offsetWidth are
      // relative to .surfaces, which already includes its padding.
      function moveUnderline(a) {
        underline.style.width = a.offsetWidth + "px";
        underline.style.transform = "translateX(" + a.offsetLeft + "px)";
      }
      var currentTab =
        surfaces.querySelector("a.current") || surfaces.querySelector("a");
      moveUnderline(currentTab);
      requestAnimationFrame(function () { surfaces.classList.add("animate"); });

      Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (a) {
        a.addEventListener("click", function (e) {
          if (a.classList.contains("current")) { e.preventDefault(); return; }
          e.preventDefault();
          Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (x) {
            x.classList.remove("current");
          });
          moveUnderline(a);
          var go = function () { location.href = a.href; };
          var done = false;
          var nav = function () { if (!done) { done = true; go(); } };
          underline.addEventListener("transitionend", nav, { once: true });
          setTimeout(nav, reduce ? 0 : 300);
        });
      });
    });
  }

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

  // Restore banner open state from localStorage so it stays visible across
  // page navigations (e.g., switching between shells).
  try {
    var wasOpen = localStorage.getItem(LS_BANNER_OPEN) === "true";
    if (wasOpen) {
      host.classList.add("open");
      setBannerHeight(BAR_H, false);
    }
  } catch (e) {}
})();
