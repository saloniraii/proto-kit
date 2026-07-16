/*
 * proto-kit preview banner — hover-reveal navigation chrome over a live shell.
 *
 * Vendored from git.soma.salesforce.com/scg-design-engineering/proto-kit
 *   _template/gh-pages-wrapper/proto-kit-banner.js (Justin Carter, 2026-07-13)
 *
 * LOCAL ADAPTATIONS
 *   • Added a "Comments" toggle that dispatches `commentsmodetoggle` — the same
 *     event `shell-comment-bar` / `shell-comments-overlay` already subscribe to.
 *   • Breadcrumb + Version / Surface menus auto-hide when the URL doesn't look
 *     like a proto-kit path (…/project/rev/shell/), so in local dev the bar
 *     shows only brand + Comments.
 *
 * WHAT THIS IS
 *   A dependency-free script that overlays a slim top bar. Hidden by default;
 *   slides down when the pointer reaches the top edge (or on keyboard focus).
 *   The live prototype keeps the full viewport; the bar costs zero layout space
 *   until summoned. All markup lives in a Shadow DOM so host CSS (SLDS, …) and
 *   the bar cannot bleed into each other.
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

  var assetsUrl = new URL(scriptEl.getAttribute("src"), document.baseURI);
  // proto-kit publishes to …/<root>/_assets/proto-kit-banner.js; locally it
  // lives next to index.html. Strip the filename either way to find "root".
  var ROOT = new URL("../", assetsUrl.href.replace(/[^/]*$/, ""));

  var rootPath = ROOT.pathname.replace(/\/+$/, "");
  var here = location.pathname;
  var rel = here.indexOf(rootPath) === 0 ? here.slice(rootPath.length) : here;
  var seg = rel.split("/").filter(Boolean);
  var PROJECT = seg[0] || "";
  var REV = seg[1] || "";
  var SHELL = seg[2] || "";

  // Local-dev heuristic: only fetch manifests + show breadcrumb when the path
  // looks like a proto-kit publish path (…/project/rev/shell/). Otherwise
  // (Vite dev on /, GH Pages on /repo/) skip the fetches and hide the crumb.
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
    '.crumb{display:flex;align-items:center;gap:6px;color:#aeb6c9;min-width:0;}' +
    '.crumb[hidden]{display:none;}' +
    '.crumb a{color:#cfd5e6;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px;}' +
    '.crumb a:hover{color:#fff;text-decoration:underline;}' +
    '.crumb .sep{color:#5b6478;}' +
    '.crumb .here{color:#fff;font-weight:600;white-space:nowrap;}' +
    '.spacer{flex:1 1 auto;}' +
    '.surfaces{position:relative;display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;background:#232838;border:1px solid #333b4d;}' +
    '.surfaces[hidden]{display:none;}' +
    '.surfaces .thumb{position:absolute;top:2px;bottom:2px;left:0;width:0;border-radius:6px;background:#fff;' +
    'transform:translateX(0);z-index:0;pointer-events:none;}' +
    '.surfaces.animate .thumb{transition:transform ' +
    (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") +
    ',width ' +
    (reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)") +
    ';}' +
    '.surfaces a{position:relative;z-index:1;padding:4px 11px;border-radius:6px;color:#aeb6c9;text-decoration:none;font-weight:600;white-space:nowrap;line-height:1.6;transition:color .18s;}' +
    '.surfaces a:hover{color:#fff;}' +
    '.surfaces a.current{color:#1b1f2b;cursor:default;}' +
    '.surfaces a.current:hover{color:#1b1f2b;}' +
    /* action button (Comments toggle) — matches menu button styling */
    '.action{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:6px;' +
    'border:1px solid #333b4d;background:#232838;color:#eef0f6;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;}' +
    '.action:hover{background:#2c3243;}' +
    '.action.on{background:#5b6bd6;border-color:#5b6bd6;color:#fff;}' +
    '.action.on:hover{background:#6a78dc;}' +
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
    '<div class="trigger"></div>' +
    '<div class="handle" title="proto-kit preview navigation"></div>' +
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
    // Comments toggle — fires the same window event shell-comment-bar +
    // shell-comments-overlay already listen to.
    '<button type="button" class="action" id="pk-comments" aria-pressed="false" title="Toggle comments (c)">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    '<span>Comments</span>' +
    '<span class="count" id="pk-comments-count" hidden>0</span>' +
    '</button>' +
    '<div class="surfaces" id="pk-surfaces" role="group" aria-label="Switch surface" hidden></div>' +
    '<div class="menu" id="pk-ver" hidden><button type="button" aria-haspopup="true" aria-expanded="false">' +
    'Version <span class="chev">▾</span></button><div class="pop" role="menu"></div></div>' +
    '</div></div>';

  (document.body || document.documentElement).appendChild(host);

  // --- Reveal / hide behavior ----------------------------------------------
  // Right-edge panels (comment bar, changelog) read --proto-banner-h to know
  // how far to duck down. Motion is coupled tightly to the bar itself so
  // the panel's top edge is always flush with the bar's bottom edge:
  //   • ON OPEN   → snap panel to 44 immediately. Bar slides down over it,
  //                 so the panel is already parked when the bar arrives.
  //   • ON CLOSE  → animate the panel from 44 → 0 IN LOCKSTEP with the bar's
  //                 220ms retract (same duration + same curve). Because both
  //                 move together, the panel's top always meets the bar's
  //                 bottom — no gap opens up mid-retract.
  var BAR_H = 44;
  var BAR_TRANSITION = "0.22s cubic-bezier(0.4, 0, 0.2, 1)";
  var rootStyle = document.documentElement.style;
  function setBannerHeight(h, animate) {
    rootStyle.setProperty("--proto-panel-transition", animate ? BAR_TRANSITION : "none");
    rootStyle.setProperty("--proto-banner-h", h + "px");
  }
  setBannerHeight(0, false);

  var hideTimer = null;
  function open() {
    clearTimeout(hideTimer);
    host.classList.add("open");
    setBannerHeight(BAR_H, false); // snap: panel parks below the bar
  }
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (anyMenuOpen()) return;
      host.classList.remove("open");  // bar begins its 220ms retract
      setBannerHeight(0, true);       // panel glides up in lockstep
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
  bar.addEventListener("focusin", open);
  bar.addEventListener("focusout", scheduleHide);

  // Public API — lets host chrome (hotkeys, launch buttons) drive the bar
  // without knowing about the Shadow DOM internals.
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
  // Wire the button to the existing prototype event contract. The overlay
  // ('shell-comments-overlay') and the right rail ('shell-comment-bar')
  // already subscribe to `commentsmodetoggle` — no other coordination needed.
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

  // Stay in sync when the mode is toggled elsewhere (floating toolbar, `c`
  // shortcut, comment-bar close button).
  window.addEventListener(COMMENTS_EVENT, function (e) {
    reflectCommentsMode(!!(e.detail && e.detail.active));
  });

  // Optional: reflect unread count if the app is emitting one. This never
  // breaks if the store isn't there — the badge simply stays hidden.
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
      function moveThumb(a) {
        thumb.style.width = a.offsetWidth + "px";
        thumb.style.transform = "translateX(" + a.offsetLeft + "px)";
      }
      var currentTab =
        surfaces.querySelector("a.current") || surfaces.querySelector("a");
      moveThumb(currentTab);
      requestAnimationFrame(function () { surfaces.classList.add("animate"); });

      Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (a) {
        a.addEventListener("click", function (e) {
          if (a.classList.contains("current")) { e.preventDefault(); return; }
          e.preventDefault();
          Array.prototype.forEach.call(surfaces.querySelectorAll("a"), function (x) {
            x.classList.remove("current");
          });
          moveThumb(a);
          var go = function () { location.href = a.href; };
          var done = false;
          var nav = function () { if (!done) { done = true; go(); } };
          thumb.addEventListener("transitionend", nav, { once: true });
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
})();
