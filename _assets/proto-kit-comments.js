/*
 * proto-kit comment surface — durable review comments attached to a preview.
 *
 * STAGE 1 — foundation
 *   This file lands the record shape, the local dev store, the Shadow DOM
 *   host, and the public API surface. It does NOT yet paint the overlay,
 *   the right rail, or the composer — those arrive in follow-up commits so
 *   each slice can be reviewed on its own. The store and record shape are
 *   the load-bearing pieces the rest of the surface plugs into, so we get
 *   them right first.
 *
 * WHY IT LIVES HERE
 *   Sibling to proto-kit-banner.js so publish-preview can inject a matching
 *   <script src="_assets/proto-kit-comments.js"> after the shell's dist/ is
 *   rsynced in. Same "vendored, dependency-free, Shadow-DOM-isolated" shape
 *   as the banner — no build step, no framework, no leak in either
 *   direction between the shell's CSS (SLDS, Tailwind, …) and our chrome.
 *
 * TRANSPORTS
 *   Stage 1 ships one transport: 'local' — localStorage + BroadcastChannel.
 *   Records serialize to the same on-disk shape a Stage 6 'github' transport
 *   will write into commit-comment bodies, so migrating a rev's comments
 *   from local to remote is a straight copy of the record set.
 *
 * IDENTITY (Stage 1 only)
 *   Placeholder: display name from localStorage.protoKitDisplayName, else
 *   "You". Stage 5 replaces this with pooled service-account + human name
 *   from a two-tier auth flow. No auth work in Stage 1.
 *
 * PIN IDENTITY
 *   Every top-level pin gets a UUID `pinId`. Replies and resolutions
 *   reference the ORIGIN pin by `parentPinId` — not by the numeric id of
 *   the commit-comment they'd become. That way threads survive republish
 *   (new SHA, same rev URL) once the github transport lands: the proxy
 *   walks the rev's recent SHAs and coalesces by `pinId`. See
 *   ~/.claude/plans/existing-prototype-for-inspiration-resilient-pancake.md
 *   Q3.
 *
 * BUILD SHA (deferred to Stage 3+)
 *   The record shape includes `commitSha`, but Stage 1 leaves it null — the
 *   comment surface has no need to know the SHA until the github transport
 *   ships. When it does, we fetch <root>/<project>/<rev>/manifest.json (same
 *   file the banner already reads for the surface switcher) and read
 *   manifest.git_sha. See publish-preview.md.
 */
(function () {
  "use strict";
  if (window.__protoKitComments) return; // guard double-inject
  window.__protoKitComments = true;

  /* ─────────────────────────── constants ──────────────────────────── */

  var SCHEMA = 1;
  var LS_RECORDS = "proto-kit-comments/v1/records";
  var LS_DISPLAY_NAME = "protoKitDisplayName";
  var LS_RAIL_OPEN = "proto-kit-comments/v1/rail-open";
  var BC_NAME = "proto-kit-comments/v1";
  var CHANGE_EVENT = "proto-kit-comments-change";

  // Pin kinds the record shape supports. `pin` and `reply` are used in
  // Stage 1; `resolution`/`unresolve`/`promoted` are recognized but only
  // produced once the resolution UI lands (Stage 2+).
  var KINDS = { PIN: "pin", REPLY: "reply", RESOLUTION: "resolution", UNRESOLVE: "unresolve", PROMOTED: "promoted" };

  /* ─────────────────────── shell adapters ─────────────────────────
     A shell (the host prototype) can register one or more adapters that
     know how to capture a snapshot of the current UI state ("what would I
     need to restore this exact view later?") and how to apply one back on
     replay. Multiple adapters can coexist (route, modals, tab selection,
     etc.); each owns its own slice of `record.state`, keyed by adapter id.

     Adapters are optional. When none register, pins carry no `state` and
     navigate-to-pin degrades to the flash/scroll it does today. */
  var _adapters = [];
  function registerShellAdapter(adapter) {
    if (!adapter || typeof adapter !== "object") return function () {};
    if (typeof adapter.id !== "string" || !adapter.id) {
      if (window.console) console.warn("[proto-kit] adapter needs an `id` string");
      return function () {};
    }
    // Replace an existing adapter with the same id (hot-reload friendly).
    _adapters = _adapters.filter(function (a) { return a.id !== adapter.id; });
    _adapters.push(adapter);
    return function unregister() {
      _adapters = _adapters.filter(function (a) { return a !== adapter; });
    };
  }
  // Ask every registered adapter for its slice of state. Failures are
  // logged and skipped — one buggy adapter must not block a pin drop.
  function captureAdapterState() {
    if (!_adapters.length) return null;
    var out = {};
    for (var i = 0; i < _adapters.length; i++) {
      var a = _adapters[i];
      if (typeof a.captureSeed !== "function") continue;
      try {
        var seed = a.captureSeed();
        if (seed !== undefined && seed !== null) out[a.id] = seed;
      } catch (e) {
        if (window.console) console.warn("[proto-kit] adapter", a.id, "captureSeed failed", e);
      }
    }
    return Object.keys(out).length ? out : null;
  }
  // Restore state from a pin. Returns a promise so a route change can
  // finish (or a component can mount) before the marker flashes.
  function applyAdapterState(state) {
    if (!state || typeof state !== "object" || !_adapters.length) {
      return Promise.resolve();
    }
    var results = [];
    for (var i = 0; i < _adapters.length; i++) {
      var a = _adapters[i];
      if (typeof a.applySeed !== "function") continue;
      var seed = state[a.id];
      if (seed === undefined) continue;
      try {
        results.push(Promise.resolve(a.applySeed(seed)));
      } catch (e) {
        if (window.console) console.warn("[proto-kit] adapter", a.id, "applySeed failed", e);
      }
    }
    return Promise.all(results).then(function () {});
  }

  /* ─────────────────── site-root + rev discovery ──────────────────── */

  // Same resolve-from-my-own-src trick the banner uses: the script URL
  // ends in _assets/proto-kit-comments.js, so ROOT is one level up and
  // the current path decomposes into [project, rev, shell].
  var scriptEl =
    document.currentScript ||
    (function () {
      var s = document.querySelectorAll('script[src*="proto-kit-comments.js"]');
      return s[s.length - 1] || null;
    })();
  var ROOT = null, PROJECT = "", REV = "", SHELL = "";
  if (scriptEl) {
    var assetsUrl = new URL(scriptEl.getAttribute("src"), document.baseURI);
    ROOT = new URL("../", assetsUrl.href.replace(/[^/]*$/, ""));
    var rootPath = ROOT.pathname.replace(/\/+$/, "");
    var here = location.pathname;
    var rel = here.indexOf(rootPath) === 0 ? here.slice(rootPath.length) : here;
    var seg = rel.split("/").filter(Boolean);
    PROJECT = seg[0] || "";
    REV = seg[1] || "";
    SHELL = seg[2] || "";
  }

  // Fallback for dev: if SHELL is empty, detect from the current HTML file
  if (!SHELL) {
    var path = location.pathname;
    var filename = path.split("/").pop() || "index.html";
    if (filename === "admin.html") SHELL = "admin";
    else if (filename === "checkout.html") SHELL = "checkout";
    else SHELL = "index";
  }

  // Rev key namespaces the local store so two revs previewing in the same
  // browser don't cross-contaminate. In dev (no ROOT), a stable fallback.
  var REV_KEY = PROJECT && REV ? PROJECT + "/" + REV : "dev";

  /* ─────────────────────────── helpers ────────────────────────────── */

  // RFC 4122 v4-ish UUID (crypto.randomUUID where available, string
  // fallback otherwise so this runs in older harnesses too). Only used
  // for pinId — cryptographic quality isn't required.
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    (window.crypto || {}).getRandomValues
      ? crypto.getRandomValues(b)
      : (function () { for (var i = 0; i < 16; i++) b[i] = (Math.random() * 256) | 0; })();
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var hex = [];
    for (var i = 0; i < 16; i++) hex.push((b[i] + 0x100).toString(16).slice(1));
    return hex[0] + hex[1] + hex[2] + hex[3] + "-" +
           hex[4] + hex[5] + "-" +
           hex[6] + hex[7] + "-" +
           hex[8] + hex[9] + "-" +
           hex[10] + hex[11] + hex[12] + hex[13] + hex[14] + hex[15];
  }

  function nowISO() { return new Date().toISOString(); }

  function currentUser() {
    var name = "";
    try { name = localStorage.getItem(LS_DISPLAY_NAME) || ""; } catch (e) {}
    return { name: name || "You", id: name || "local" };
  }

  /* ─────────────────────────── record shape ───────────────────────── */

  /**
   * Canonical proto-kit comment record. The `local` transport stringifies
   * this straight into localStorage; the `github` transport (Stage 6) will
   * serialize it as YAML frontmatter + markdown into a commit-comment body.
   * Same shape either way — a rev's comments migrate transport by copy.
   *
   *   {
   *     schema:       1,
   *     kind:         'pin' | 'reply' | 'resolution' | 'unresolve' | 'promoted',
   *     pinId:        <uuid>            // origin pin identity, spans SHAs
   *     parentPinId:  <uuid> | null      // reply/resolution → origin pin's pinId
   *     rev:          '<project>/<rev>' // stable across republish
   *     commitSha:    <string> | null   // filled by github transport
   *     shell:        <string>          // 'lex-slds' | 'slack' | ...
   *     surface:      <string>          // route or logical surface within shell
   *     anchor:       { scope, container, relX, relY } | null
   *     state:        { seed: <opaque> } | null
   *     screenshot:   { dataUrl, w, h } | null   // stage 3
   *     author:       { id, name }
   *     body:         <string>
   *     createdAt:    <iso>
   *   }
   */
  function makePin(input) {
    return {
      schema: SCHEMA,
      kind: KINDS.PIN,
      pinId: uuid(),
      parentPinId: null,
      rev: REV_KEY,
      commitSha: null,
      shell: SHELL || "",
      surface: input.surface || "",
      anchor: input.anchor || null,
      state: input.state || null,
      screenshot: input.screenshot || null,
      author: currentUser(),
      body: input.body || "",
      createdAt: nowISO(),
    };
  }

  function makeReply(parentPinId, input) {
    return {
      schema: SCHEMA,
      kind: KINDS.REPLY,
      pinId: uuid(),
      parentPinId: parentPinId,
      rev: REV_KEY,
      commitSha: null,
      shell: SHELL || "",
      surface: input.surface || "",
      anchor: null,   // replies live under the parent pin, no anchor of their own
      state: null,
      screenshot: null,
      author: currentUser(),
      body: input.body || "",
      createdAt: nowISO(),
    };
  }

  function makeResolution(parentPinId, input) {
    return {
      schema: SCHEMA,
      kind: input && input.unresolve ? KINDS.UNRESOLVE : KINDS.RESOLUTION,
      pinId: uuid(),
      parentPinId: parentPinId,
      rev: REV_KEY,
      commitSha: null,
      shell: SHELL || "",
      surface: input && input.surface || "",
      anchor: null,
      state: null,
      screenshot: null,
      author: currentUser(),
      body: (input && input.body) || "",
      createdAt: nowISO(),
    };
  }

  /* ───────────────────────── local dev store ──────────────────────── */

  // Everything for every rev lives in one localStorage key as {rev: [record,…]}.
  // Small, easy to inspect in devtools, and matches the mock-sfClient pattern
  // the workforce-scheduling-flow prototype already uses.
  function readAll() {
    try {
      var raw = localStorage.getItem(LS_RECORDS);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  function writeAll(map) {
    try { localStorage.setItem(LS_RECORDS, JSON.stringify(map)); } catch (e) {}
  }
  function readRev() {
    var m = readAll();
    return Array.isArray(m[REV_KEY]) ? m[REV_KEY].slice() : [];
  }
  function writeRev(records) {
    var m = readAll();
    m[REV_KEY] = records;
    writeAll(m);
  }

  // Cross-tab and cross-frame realtime. BroadcastChannel where it exists;
  // fall back to the 'storage' event so multi-tab still works in Safari
  // versions that shipped BC late (kept minimal — a storage event fires in
  // OTHER tabs but not the writing tab, so writers also dispatch locally).
  var bc = null;
  try { bc = ("BroadcastChannel" in window) ? new BroadcastChannel(BC_NAME) : null; } catch (e) { bc = null; }

  function broadcast() {
    if (bc) { try { bc.postMessage({ t: "change", rev: REV_KEY }); } catch (e) {} }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
  if (bc) {
    bc.addEventListener("message", function (e) {
      if (e && e.data && e.data.t === "change" && e.data.rev === REV_KEY) {
        window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
      }
    });
  }
  window.addEventListener("storage", function (e) {
    if (e.key === LS_RECORDS) window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  });

  /* ──────────────────────── transports ──────────────────────────── */

  // Every transport implements the same shape:
  //   list():     Promise<record[]> | record[]  — full record set for the rev
  //   add(record):Promise<record>   | record    — persist one record
  //   remove(id): Promise<void>     | void      — drop pin + its dependents
  //   clear():    Promise<void>     | void      — wipe rev (dev only)
  //   subscribe(cb): unsub          — fires on any change (own or remote)
  //
  // The surface itself never awaits — it reads from a synchronous cache
  // (getRecords) that transports push into on load and after every write.
  // That lets the UI stay simple; async only lives inside the transport.

  var _records = []; // synchronous cache — the UI reads THIS, not the transport

  // ── local transport (default) ────────────────────────────────────
  // localStorage + BroadcastChannel. Synchronous — writes are visible
  // to the next getRecords() call.
  var localTransport = {
    name: "local",
    list: function () { return readRev(); },
    add: function (record) {
      var rows = readRev();
      rows.push(record);
      writeRev(rows);
      broadcast();
      return record;
    },
    remove: function (pinId) {
      var rows = readRev().filter(function (r) { return r.pinId !== pinId && r.parentPinId !== pinId; });
      writeRev(rows);
      broadcast();
    },
    clear: function () {
      var m = readAll();
      delete m[REV_KEY];
      writeAll(m);
      broadcast();
    },
    subscribe: function (cb) {
      var handler = function () { cb(); };
      window.addEventListener(CHANGE_EVENT, handler);
      return function () { window.removeEventListener(CHANGE_EVENT, handler); };
    },
  };

  // The active transport. Set by initTransport() based on config; can
  // be swapped at runtime via api.setTransport(name).
  var transport = localTransport;

  // Refill the synchronous cache from whatever transport is active.
  // Called on subscribe events. Updates _records then calls render()
  // directly so the UI reflects the new data.
  function refreshCache() {
    var result = transport.list();
    if (result && typeof result.then === "function") {
      result.then(function (rows) {
        _records = Array.isArray(rows) ? rows : [];
        render();
      }).catch(function (e) {
        if (window.console) console.warn("[proto-kit] transport.list failed", e);
      });
    } else {
      _records = Array.isArray(result) ? result : [];
      render();
    }
  }

  // The surface reads records synchronously — this is the ONLY path.
  function getRecords() { return _records; }

  // Add + remove: fire-and-forget through the active transport. The
  // transport will fire a change event when the write completes; the
  // cache repopulates + UI repaints then. For the local transport
  // that's synchronous; for the async mock it's ~150ms later.
  function txAdd(record) {
    var out = transport.add(record);
    if (out && typeof out.then === "function") {
      out.catch(function (e) { if (window.console) console.warn("[proto-kit] transport.add failed", e); });
    }
    return record;
  }
  function txRemove(pinId) {
    var out = transport.remove(pinId);
    if (out && typeof out.then === "function") {
      out.catch(function (e) { if (window.console) console.warn("[proto-kit] transport.remove failed", e); });
    }
  }

  var _txUnsub = null;
  function initTransport(next) {
    if (_txUnsub) { _txUnsub(); _txUnsub = null; }
    transport = next || localTransport;
    _records = [];
    _txUnsub = transport.subscribe(refreshCache);
    refreshCache();
  }

  /* ─────────────────────── record serializer ────────────────────── */

  // GitHub commit comments are markdown bodies. To make them both
  // human-readable and machine-parseable, we frame every record as
  //   ---
  //   yaml-flow header
  //   ---
  //
  //   markdown body
  //
  // YAML frontmatter is the community standard (Jekyll/Hugo/Obsidian),
  // and GitHub renders the fenced block as a code block — so the meta
  // stays legible in a browser view of the comment. We ship a tiny
  // flow-only serializer/parser rather than pull in a library.

  var FM_DELIM = "---";

  function serialize(record) {
    // Only include fields with values; keeps the header short. Order is
    // fixed for determinism (diff-friendly).
    var lines = [];
    lines.push(FM_DELIM);
    lines.push("schema: " + record.schema);
    lines.push("kind: " + record.kind);
    lines.push("pinId: " + record.pinId);
    if (record.parentPinId) lines.push("parentPinId: " + record.parentPinId);
    if (record.rev)         lines.push("rev: " + yamlScalar(record.rev));
    if (record.commitSha)   lines.push("commitSha: " + record.commitSha);
    if (record.shell)       lines.push("shell: " + yamlScalar(record.shell));
    if (record.surface)     lines.push("surface: " + yamlScalar(record.surface));
    if (record.anchor) {
      lines.push(
        "anchor: { scope: " + yamlScalar(record.anchor.scope || "surface") +
        ", relX: " + Number(record.anchor.relX).toFixed(4) +
        ", relY: " + Number(record.anchor.relY).toFixed(4) + " }"
      );
    }
    // Shell-adapter seeds. Opaque to the surface — each adapter serializes
    // its own state to a plain-JSON-safe value. Emitted as a single JSON
    // scalar so anything (nested objects, arrays) round-trips losslessly.
    if (record.state && typeof record.state === "object") {
      var stateKeys = Object.keys(record.state);
      if (stateKeys.length) {
        lines.push("state: " + yamlScalar(JSON.stringify(record.state)));
      }
    }
    if (record.author) {
      lines.push(
        "author: { id: " + yamlScalar(record.author.id || "") +
        ", name: " + yamlScalar(record.author.name || "") + " }"
      );
    }
    if (record.createdAt) lines.push("createdAt: " + record.createdAt);
    lines.push(FM_DELIM);
    lines.push("");
    lines.push(record.body || "");
    return lines.join("\n");
  }

  // Quote a scalar if it contains YAML-special characters. Cheap and
  // safe for our field set — we never put multi-line values in the
  // header, and control chars are unlikely in comment metadata.
  function yamlScalar(v) {
    var s = String(v == null ? "" : v);
    if (/^[\s"'{}\[\],&*#?|<>=!%@`]/.test(s) || /[:,{}\[\]#&*!|>%@`]/.test(s) || s === "") {
      return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
    }
    return s;
  }

  function parse(body) {
    // Expects "---\n<header>\n---\n<md>". Returns null if the format
    // isn't recognized (which is fine — a stray commit-comment written
    // by hand shouldn't crash the surface).
    if (typeof body !== "string" || body.indexOf(FM_DELIM) !== 0) return null;
    var end = body.indexOf("\n" + FM_DELIM, FM_DELIM.length);
    if (end < 0) return null;
    var header = body.slice(FM_DELIM.length + 1, end);
    var mdStart = end + FM_DELIM.length + 1;
    if (body[mdStart] === "\n") mdStart++;
    var md = body.slice(mdStart);

    var rec = { body: md };
    var lines = header.split("\n");
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var colon = line.indexOf(":");
      if (colon < 0) continue;
      var key = line.slice(0, colon).trim();
      var val = line.slice(colon + 1).trim();
      if (!key) continue;
      if (key === "anchor" || key === "author") {
        rec[key] = parseFlowObject(val);
      } else if (key === "schema") {
        rec.schema = Number(val) || 1;
      } else if (key === "state") {
        // Shell-adapter seeds. Stored as a JSON scalar; missing / malformed
        // seeds are safely ignored so a bad record doesn't crash the parser.
        try { rec.state = JSON.parse(unquote(val)); }
        catch (e) { rec.state = null; }
      } else {
        rec[key] = unquote(val);
      }
    }
    if (!rec.pinId || !rec.kind) return null;
    return rec;
  }

  function unquote(v) {
    if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') {
      return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    return v;
  }

  // Parses "{ k: v, k2: v2 }" — flow-style YAML mapping, one level deep.
  // No nested maps, no anchors, no comments. Enough for anchor/author.
  function parseFlowObject(s) {
    if (s.charAt(0) !== "{") return null;
    var inner = s.slice(1, s.lastIndexOf("}"));
    var out = {};
    // Split on top-level commas (there are no nested {} in our shape).
    var parts = inner.split(",");
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var c = p.indexOf(":");
      if (c < 0) continue;
      var k = p.slice(0, c).trim();
      var v = p.slice(c + 1).trim();
      if (!k) continue;
      // Numbers vs strings — best effort. Coordinate fields are numeric;
      // author/scope are strings.
      var n = Number(v);
      out[k] = (v !== "" && !isNaN(n) && /^-?[\d.]+$/.test(v)) ? n : unquote(v);
    }
    return out;
  }

  /* ─────────────────── mock github transport ────────────────────── */

  // In-memory stand-in for the eventual real GitHub commit-comments
  // transport. Records live SERIALIZED so this exercises the real
  // parser/serializer round-trip. Simulated latency surfaces any
  // sync-write assumptions in the UI code.
  //
  // Stage 6 will replace `write`/`fetch` with real
  //   POST /repos/:owner/:repo/commits/:sha/comments
  //   GET  /repos/:owner/:repo/commits/:sha/comments
  // calls. The mock keeps the same shape so no UI code changes then.
  function makeGithubMockTransport() {
    var LATENCY_READ = 80;
    var LATENCY_WRITE = 150;
    var LS_MOCK = "proto-kit-comments/v1/gh-mock/" + REV_KEY;
    var byId = {};    // fakeCommentId → body
    var seq = 1;
    var listeners = [];

    // Seed from a mirror in localStorage so the mock persists across
    // reloads (a real proto-kit tab would refetch from the API each
    // time; this makes the harness usable without every reload wiping
    // the pin set).
    try {
      var raw = localStorage.getItem(LS_MOCK);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          byId = parsed.byId || {};
          seq = parsed.seq || 1;
        }
      }
    } catch (e) {}

    function persist() {
      try { localStorage.setItem(LS_MOCK, JSON.stringify({ byId: byId, seq: seq })); } catch (e) {}
    }
    function fire() {
      listeners.slice().forEach(function (fn) { try { fn(); } catch (e) {} });
    }

    function list() {
      return new Promise(function (resolve) {
        setTimeout(function () {
          var out = [];
          Object.keys(byId).forEach(function (id) {
            var rec = parse(byId[id]);
            if (rec) out.push(rec);
          });
          out.sort(function (a, b) { return (a.createdAt || "") < (b.createdAt || "") ? -1 : 1; });
          resolve(out);
        }, LATENCY_READ);
      });
    }

    function add(record) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          var id = "mock-" + (seq++);
          byId[id] = serialize(record);
          persist();
          fire();
          resolve(record);
        }, LATENCY_WRITE);
      });
    }

    function remove(pinId) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          Object.keys(byId).forEach(function (id) {
            var rec = parse(byId[id]);
            if (!rec) return;
            if (rec.pinId === pinId || rec.parentPinId === pinId) delete byId[id];
          });
          persist();
          fire();
          resolve();
        }, LATENCY_WRITE);
      });
    }

    function clear() {
      return new Promise(function (resolve) {
        setTimeout(function () {
          byId = {}; seq = 1;
          persist();
          fire();
          resolve();
        }, LATENCY_WRITE);
      });
    }

    function subscribe(cb) {
      listeners.push(cb);
      return function () {
        var i = listeners.indexOf(cb);
        if (i >= 0) listeners.splice(i, 1);
      };
    }

    return {
      name: "github-mock",
      list: list, add: add, remove: remove, clear: clear, subscribe: subscribe,
    };
  }

  /* ────────────── group records into pin threads ──────────────── */

  // Roll a flat record set into { pin, replies:[], resolutions:[], resolved }.
  // Used by the (yet-to-be-built) feed and overlay in later commits.
  function toThreads(records) {
    var byId = {};
    var order = [];
    records.forEach(function (r) {
      if (r.kind === KINDS.PIN) {
        byId[r.pinId] = { pin: r, replies: [], resolutions: [], resolved: false };
        order.push(r.pinId);
      }
    });
    records.forEach(function (r) {
      if (r.kind === KINDS.REPLY && r.parentPinId && byId[r.parentPinId]) {
        byId[r.parentPinId].replies.push(r);
      } else if ((r.kind === KINDS.RESOLUTION || r.kind === KINDS.UNRESOLVE) && r.parentPinId && byId[r.parentPinId]) {
        byId[r.parentPinId].resolutions.push(r);
      }
    });
    // Latest resolution/unresolve wins.
    order.forEach(function (id) {
      var t = byId[id];
      t.replies.sort(function (a, b) { return a.createdAt < b.createdAt ? -1 : 1; });
      t.resolutions.sort(function (a, b) { return a.createdAt < b.createdAt ? -1 : 1; });
      var last = t.resolutions[t.resolutions.length - 1];
      t.resolved = last ? last.kind === KINDS.RESOLUTION : false;
    });
    return order.map(function (id) { return byId[id]; });
  }

  /* ─────────────────────── Shadow DOM host ────────────────────────── */

  // The host is created eagerly so consumers can query it, but the inner
  // markup for the overlay/rail/composer is intentionally empty in Stage 1.
  // The style block lives inside the shadow root so nothing leaks into
  // the shell and nothing from the shell (SLDS, Tailwind) can style us.
  var host = document.createElement("div");
  host.id = "proto-kit-comments-host";
  host.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483646;pointer-events:none;";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Palette mirrors the banner (dark chrome, cool accent) so both surfaces
  // look like proto-kit rather than the shell they've been injected into.
  var TR = reduce ? "0s" : ".22s cubic-bezier(.4,0,.2,1)";

  root.innerHTML =
    "<style>" +
    ":host,*{box-sizing:border-box;}" +
    ".wrap{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.4;color:#eef0f6;}" +
    "button{font:inherit;color:inherit;}" +
    // Host has pointer-events:none so clicks fall through to the shell
    // by default. The rail — real UI chrome — needs to opt
    // back in explicitly; the overlay layer stays see-through except
    // for its own children (pin composer, etc.).
    ".rail{pointer-events:auto;}" +
    ".layer{position:fixed;inset:0;pointer-events:none;}" +
    ".layer > *{pointer-events:auto;}" +
    ".overlay{position:fixed;inset:0;}" +

    /* ── rail ──
       Park below the proto-kit banner when it's revealed; glide up when it
       retracts. --proto-banner-h flips 0 → 44 → 0 and --proto-panel-transition
       switches between snap and glide, both published by proto-kit-banner.js.
       Falls back cleanly (top:0, no transition) if the banner isn't loaded. */
    ".rail{position:fixed;top:var(--proto-banner-h,0px);right:0;bottom:0;width:var(--proto-cbar-w,300px);display:flex;flex-direction:column;" +
    "background:#1a1a1d;border-left:1px solid rgba(255,255,255,.08);" +
    "box-shadow:-12px 0 40px -24px rgba(0,0,0,.6);" +
    "transform:translateX(100%);transition:transform " + TR + ",top var(--proto-panel-transition,none);}" +
    ":host(.rail-open) .rail{transform:translateX(0);}" +

    ".rail__head{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;padding:16px 18px 8px;}" +
    ".rail__title{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:650;letter-spacing:-.01em;color:#f4f4f6;}" +
    ".rail__count{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:20px;padding:0 7px;" +
    "border-radius:10px;background:rgba(92,200,160,.20);color:#5cc8a0;font-size:11px;font-weight:700;" +
    "font-variant-numeric:tabular-nums;}" +
    ".rail__close{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;" +
    "border:none;border-radius:8px;background:transparent;color:#8a8a95;cursor:pointer;transition:background .13s;}" +
    ".rail__close:hover{background:rgba(255,255,255,.08);color:#f4f4f6;}" +
    ".rail__close svg{width:14px;height:14px;display:block;}" +

    ".rail__tabs{flex-shrink:0;display:flex;gap:16px;padding:0 18px;border-bottom:1px solid rgba(255,255,255,.08);}" +
    ".rail-tab{position:relative;padding:10px 4px 11px;border:none;background:transparent;color:#8a8a95;" +
    "font-size:12.5px;font-weight:600;letter-spacing:-.005em;cursor:pointer;transition:color .13s;}" +
    ".rail-tab:hover{color:#c2c2cb;}" +
    ".rail-tab.on{color:#f4f4f6;}" +
    ".rail-tab.on::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:2px;border-radius:2px;background:#5cc8a0;}" +

    ".rail__body{flex:1 1 auto;overflow-y:auto;padding:6px 18px 24px;}" +
    ".rail__empty{margin:56px 0;text-align:center;font-size:12.5px;color:#8a8a95;}" +
    ".rail__empty strong{display:block;margin-bottom:4px;color:#c2c2cb;font-weight:600;}" +

    /* ── thread card ── */
    // The card itself is clickable — role='button', tabindex='0' — so a
    // whole-body click navigates back to the pin's spot (Figma pattern).
    // Interactive children (Reply, resolve, kebab, textarea) live inside
    // and use [data-stop] so their clicks don't bubble into "navigate".
    ".thread{position:relative;padding:14px 34px 14px 0;border-top:1px solid rgba(255,255,255,.06);" +
    "cursor:pointer;transition:background .12s;border-radius:6px;margin:0 -8px;padding-left:8px;padding-right:8px;}" +
    ".thread:first-child{border-top:none;}" +
    ".thread:hover{background:rgba(255,255,255,.03);}" +
    ".thread:focus-visible{outline:2px solid #5b6bd6;outline-offset:-2px;}" +
    ".thread--resolved{opacity:.55;}" +
    ".thread--resolved:hover{opacity:.75;}" +
    // Post-navigate emphasis: brief tint + inset ring, mirrors the
    // marker--focus pulse so the eye tracks between the two views.
    ".thread--focus{background:rgba(91,107,214,.10);box-shadow:inset 0 0 0 1px rgba(91,107,214,.30);}" +

    // Header row: author + time on the left; check + kebab pinned right.
    // The two right-side controls sit in absolute space so long author
    // names or a resolved badge don't push them around.
    ".thread__pin{display:flex;align-items:baseline;gap:8px;margin-bottom:6px;padding-right:52px;}" +
    ".thread__author{font-size:12.5px;font-weight:650;color:#f4f4f6;}" +
    ".thread__time{flex:1 1 auto;font-size:11px;color:#8a8a95;font-variant-numeric:tabular-nums;}" +
    ".thread__badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;" +
    "font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;" +
    "color:#5cc8a0;background:rgba(46,132,74,.16);}" +
    ".thread__where{margin:-2px 0 6px;font-size:11px;color:#8a8a95;}" +
    ".thread__body{margin:0 0 10px;font-size:13px;line-height:1.5;color:#e6e6eb;white-space:pre-wrap;word-wrap:break-word;}" +

    // Top-right icon controls. The check has a filled 'on' state so a
    // resolved thread reads at a glance even before the badge is read.
    ".thread__ctl{position:absolute;top:12px;display:inline-flex;align-items:center;justify-content:center;" +
    "width:26px;height:26px;padding:0;border:none;border-radius:6px;background:transparent;" +
    "color:#8a8a95;cursor:pointer;transition:background .12s,color .12s;}" +
    ".thread__ctl:hover{background:rgba(255,255,255,.08);color:#f4f4f6;}" +
    ".thread__ctl svg{width:14px;height:14px;display:block;}" +
    // Decorative icons must not steal clicks from their parent button —
    // the delegated handler on .rail__body dispatches on the button's
    // data-action, and SVG target-capture would silently swallow the click.
    ".rail svg{pointer-events:none;}" +
    ".thread__check{right:36px;}" +
    ".thread__check--on{color:#5cc8a0;}" +
    ".thread__check--on:hover{color:#5cc8a0;background:rgba(46,132,74,.18);}" +
    ".thread__kebab{right:8px;}" +

    // Menu popover — anchored under the kebab, closes on outside click.
    ".thread__menu{position:absolute;top:38px;right:8px;min-width:160px;padding:4px;" +
    "background:#232838;border:1px solid rgba(255,255,255,.10);border-radius:8px;" +
    "box-shadow:0 12px 32px -12px rgba(0,0,0,.55);z-index:1;}" +
    ".thread__menu[hidden]{display:none;}" +
    ".thread__mitem{display:block;width:100%;padding:7px 10px;border:none;border-radius:5px;background:transparent;" +
    "color:#eef0f6;font-size:12.5px;text-align:left;cursor:pointer;}" +
    ".thread__mitem:hover{background:rgba(255,255,255,.06);}" +
    ".thread__mitem--danger:hover{background:rgba(224,80,80,.16);color:#ff8c8c;}" +

    ".thread__replies{margin:0 0 8px;padding:8px 0 0 10px;list-style:none;" +
    "border-left:2px solid rgba(255,255,255,.10);}" +
    ".reply + .reply{margin-top:8px;}" +
    ".reply__meta{display:flex;align-items:baseline;gap:6px;margin-bottom:2px;}" +
    ".reply__author{font-size:12px;font-weight:600;color:#e6e6eb;}" +
    ".reply__time{font-size:10.5px;color:#8a8a95;font-variant-numeric:tabular-nums;}" +
    ".reply__body{margin:0;font-size:12.5px;line-height:1.5;color:#c2c2cb;white-space:pre-wrap;word-wrap:break-word;}" +

    ".thread__actions{display:flex;gap:10px;margin-top:4px;}" +
    ".thread__act{padding:4px 0;border:none;background:transparent;color:#8a8a95;font-size:11.5px;" +
    "font-weight:600;cursor:pointer;transition:color .12s;}" +
    ".thread__act:hover{color:#c3ccff;}" +

    /* ── inline reply composer ── */
    ".reply-form{margin-top:10px;padding:10px;border:1px solid rgba(255,255,255,.10);border-radius:8px;" +
    "background:rgba(255,255,255,.02);}" +
    ".reply-form textarea{width:100%;min-height:60px;padding:6px 8px;border:none;border-radius:6px;" +
    "background:rgba(255,255,255,.04);color:#eef0f6;font:inherit;resize:vertical;outline:none;}" +
    ".reply-form textarea:focus{background:rgba(255,255,255,.06);box-shadow:0 0 0 1px #5cc8a0 inset;}" +
    ".reply-form__row{display:flex;justify-content:flex-end;gap:6px;margin-top:8px;}" +
    ".reply-form__btn{padding:5px 12px;border:1px solid rgba(255,255,255,.12);border-radius:6px;" +
    "background:transparent;color:#c2c2cb;font-size:12px;font-weight:600;cursor:pointer;transition:background .12s;}" +
    ".reply-form__btn:hover{background:rgba(255,255,255,.06);color:#f4f4f6;}" +
    ".reply-form__btn--primary{background:#5cc8a0;border-color:#5cc8a0;color:#fff;}" +
    ".reply-form__btn--primary:hover{background:#6f7ee0;}" +
    ".reply-form__btn:disabled{opacity:.4;cursor:not-allowed;}" +


    /* ── overlay: pin placement mode ── */
    // Overlay is see-through by default; in add-mode it opts back in to
    // pointer events, gets a tinted scrim so the mode is obvious, and
    // shows a custom cursor matching the marker shape exactly.
    ":host(.add-mode) .overlay{pointer-events:auto;" +
    "cursor:url('data:image/svg+xml;utf8,<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><defs><filter id=\"s\"><feDropShadow dx=\"0\" dy=\"1\" stdDeviation=\"1\" flood-opacity=\"0.25\"/></filter></defs><path d=\"M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24H0V12C0 5.37258 5.37258 0 12 0Z\" fill=\"%235cc8a0\" filter=\"url(%23s)\"/></svg>') 12 12,crosshair;" +
    "background:rgba(91,107,214,.06);box-shadow:inset 0 0 0 2px rgba(91,107,214,.35);}" +
    // Small floating chip near the pointer telling the user what to do.
    ".add-hint{position:fixed;top:12px;left:50%;transform:translateX(-50%);" +
    "padding:8px 14px;border-radius:999px;background:#1b1f2b;color:#eef0f6;" +
    "border:1px solid rgba(255,255,255,.12);font-size:12.5px;font-weight:600;" +
    "box-shadow:0 6px 24px -8px rgba(0,0,0,.55);pointer-events:none;}" +
    ".add-hint[hidden]{display:none;}" +
    ".add-hint kbd{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:4px;" +
    "background:rgba(255,255,255,.08);color:#c2c2cb;font-size:11px;font-family:inherit;}" +

    /* ── pin markers on the overlay ── */
    // Positioned in absolute coordinates written by the render loop.
    // Small dot with author initials; hover expands slightly; keeps the
    // shell visible around it. Green for open, gray for resolved.
    ".marker{position:absolute;width:24px;height:24px;transform:translate(-50%,-50%);" +
    "display:inline-flex;align-items:center;justify-content:center;" +
    "border-radius:12px 12px 12px 3px;background:#5cc8a0;color:#fff;" +
    "font-size:10px;font-weight:700;letter-spacing:.02em;cursor:pointer;" +
    "box-shadow:0 2px 6px -1px rgba(0,0,0,.25);" +
    "transition:transform .12s,box-shadow .12s;pointer-events:auto;}" +
    ".marker:hover{transform:translate(-50%,-50%) scale(1.08);" +
    "box-shadow:0 3px 8px -1px rgba(0,0,0,.3);}" +
    ".marker--resolved{background:#6b6b78;opacity:.6;}" +
    ".marker--focus{transform:translate(-50%,-50%) scale(1.15);" +
    "box-shadow:0 0 0 3px #5cc8a0,0 0 0 5px rgba(92,200,160,.35);}" +

    /* ── floating composer ── */
    // Anchored at the click point, offset a hair so it doesn't cover the
    // marker itself. Absolute inside the overlay layer; the wrap owns it.
    ".composer{position:absolute;min-width:280px;max-width:320px;" +
    "background:#1a1a1d;border:1px solid rgba(255,255,255,.12);border-radius:10px;" +
    "box-shadow:0 12px 32px -8px rgba(0,0,0,.55);padding:12px;" +
    "pointer-events:auto;transform:translate(14px,-6px);}" +
    ".composer textarea{width:100%;min-height:70px;padding:6px 8px;border:none;border-radius:6px;" +
    "background:rgba(255,255,255,.04);color:#eef0f6;font:inherit;resize:vertical;outline:none;" +
    "font-size:13px;line-height:1.4;}" +
    ".composer textarea:focus{background:rgba(255,255,255,.06);box-shadow:0 0 0 1px #5cc8a0 inset;}" +
    ".composer__where{margin:0 0 8px;font-size:11px;color:#8a8a95;" +
    "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
    ".composer__row{display:flex;justify-content:flex-end;gap:6px;margin-top:8px;}" +
    ".composer__btn{padding:5px 12px;border:1px solid rgba(255,255,255,.12);border-radius:6px;" +
    "background:transparent;color:#c2c2cb;font-size:12px;font-weight:600;cursor:pointer;transition:background .12s;}" +
    ".composer__btn:hover{background:rgba(255,255,255,.06);color:#f4f4f6;}" +
    ".composer__btn--primary{background:#5cc8a0;border-color:#5cc8a0;color:#fff;}" +
    ".composer__btn--primary:hover{background:#6f7ee0;}" +
    ".composer__btn:disabled{opacity:.4;cursor:not-allowed;}" +
    "</style>" +

    "<div class='wrap'>" +
    "<div class='layer overlay' aria-hidden='true'>" +
    "<div data-markers></div>" +
    "</div>" +
    "<div class='add-hint' data-hint hidden>Click anywhere to place a comment<kbd>Esc</kbd></div>" +
    "<aside class='rail' role='complementary' aria-label='Comments' aria-hidden='true'>" +
    "<div class='rail__head'>" +
    "<div class='rail__title'>Comments <span class='rail__count' data-head-count>0</span></div>" +
    "<button type='button' class='rail__close' aria-label='Close comments'>" +
    "<svg viewBox='0 0 14 14' aria-hidden='true'><path d='M2 2 L12 12 M12 2 L2 12' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' fill='none'/></svg>" +
    "</button>" +
    "</div>" +
    "<div class='rail__tabs' role='tablist'>" +
    "<button type='button' class='rail-tab on' role='tab' data-tab='open' aria-selected='true'>Open</button>" +
    "<button type='button' class='rail-tab' role='tab' data-tab='resolved' aria-selected='false'>Resolved</button>" +
    "</div>" +
    "<div class='rail__body' data-body></div>" +
    "</aside>" +
    "</div>";

  // Attach lazily — some shells set up their own <body> late. Wait for it.
  function attach() {
    if (host.isConnected) return;
    (document.body || document.documentElement).appendChild(host);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attach);
  } else {
    attach();
  }

  /* ──────────────────────── rail render loop ──────────────────────── */

  var rail = root.querySelector(".rail");
  var headCount = root.querySelector("[data-head-count]");
  var railBody = root.querySelector("[data-body]");
  var tabs = Array.prototype.slice.call(root.querySelectorAll(".rail-tab"));
  var railClose = root.querySelector(".rail__close");
  var overlay = root.querySelector(".overlay");
  var markerHost = root.querySelector("[data-markers]");
  var addHint = root.querySelector("[data-hint]");

  // View state — the rail supports one filter tab at a time (open/resolved)
  // and a single inline reply composer + menu open at once. Kept intentionally
  // small; a Stage 2 pin-focus target will slot in as another key.
  //   addMode:    click-to-drop is armed
  //   composer:   { x, y, anchor, surface, draft } | null — floating composer
  //   focusPinId: pin currently emphasized on the overlay (post-navigate flash)
  //   namePrompt: { x, y, draft } | null — first-time name collection
  var view = {
    tab: "open",
    replyOpenFor: null,
    replyDraft: "",
    menuOpenFor: null,
    addMode: false,
    composer: null,
    focusPinId: null,
    namePrompt: null,
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Relative time — cheap 2-word "3m ago" / "yesterday" / "Mar 4" so the
  // feed reads at a glance without a date library. Comments older than a
  // week fall back to a locale-neutral short date.
  function relTime(iso) {
    var t = Date.parse(iso);
    if (isNaN(t)) return "";
    var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 45) return "just now";
    if (s < 90) return "1m ago";
    if (s < 3600) return Math.round(s / 60) + "m ago";
    if (s < 5400) return "1h ago";
    if (s < 86400) return Math.round(s / 3600) + "h ago";
    if (s < 172800) return "yesterday";
    if (s < 604800) return Math.round(s / 86400) + "d ago";
    var d = new Date(t);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function renderReplies(replies) {
    if (!replies.length) return "";
    return "<ul class='thread__replies'>" +
      replies.map(function (r) {
        return "<li class='reply'>" +
          "<div class='reply__meta'>" +
          "<span class='reply__author'>" + esc(r.author && r.author.name || "Anonymous") + "</span>" +
          "<span class='reply__time'>" + esc(relTime(r.createdAt)) + "</span>" +
          "</div>" +
          "<p class='reply__body'>" + esc(r.body) + "</p>" +
          "</li>";
      }).join("") +
      "</ul>";
  }

  function renderReplyForm(threadId) {
    var isOpen = view.replyOpenFor === threadId;
    if (!isOpen) return "";
    var draft = view.replyDraft || "";
    return "<div class='reply-form'>" +
      "<textarea data-reply-input placeholder='Reply…' aria-label='Reply'>" + esc(draft) + "</textarea>" +
      "<div class='reply-form__row'>" +
      "<button type='button' class='reply-form__btn' data-reply-cancel>Cancel</button>" +
      "<button type='button' class='reply-form__btn reply-form__btn--primary' data-reply-submit " +
      (draft.trim() ? "" : "disabled") + ">Reply</button>" +
      "</div></div>";
  }

  function renderThread(t) {
    var pin = t.pin;
    var where = pin.surface || pin.shell || "";
    var menuOpen = view.menuOpenFor === pin.pinId;
    // check icon: outline when open, filled disc when resolved (SVG paths
    // trace both variants; a resolved thread also gets a badge for redundancy)
    var checkSvg = t.resolved
      ? "<svg viewBox='0 0 14 14' aria-hidden='true'><circle cx='7' cy='7' r='6' fill='currentColor'/><path d='M4 7.4 6.2 9.4 10 5.4' stroke='#1a1a1d' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' fill='none'/></svg>"
      : "<svg viewBox='0 0 14 14' aria-hidden='true'><circle cx='7' cy='7' r='5.4' stroke='currentColor' stroke-width='1.4' fill='none'/><path d='M4 7.4 6.2 9.4 10 5.4' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' fill='none'/></svg>";
    var focus = view.focusPinId === pin.pinId ? " thread--focus" : "";
    return "<div class='thread" + (t.resolved ? " thread--resolved" : "") + focus +
      "' role='button' tabindex='0' data-thread='" + esc(pin.pinId) + "'" +
      " aria-label='Open pin by " + esc(pin.author && pin.author.name || "Anonymous") + "'>" +

      "<button type='button' class='thread__ctl thread__check" + (t.resolved ? " thread__check--on" : "") +
      "' data-stop data-action='toggle-resolve' aria-pressed='" + (t.resolved ? "true" : "false") +
      "' title='" + (t.resolved ? "Reopen" : "Resolve") + "'>" + checkSvg + "</button>" +

      "<button type='button' class='thread__ctl thread__kebab' data-stop data-action='toggle-menu'" +
      " aria-haspopup='menu' aria-expanded='" + (menuOpen ? "true" : "false") +
      "' aria-label='More actions'>" +
      "<svg viewBox='0 0 14 14' aria-hidden='true'><circle cx='3' cy='7' r='1.2' fill='currentColor'/><circle cx='7' cy='7' r='1.2' fill='currentColor'/><circle cx='11' cy='7' r='1.2' fill='currentColor'/></svg>" +
      "</button>" +

      (menuOpen
        ? "<div class='thread__menu' role='menu' data-stop>" +
          "<button type='button' role='menuitem' class='thread__mitem' data-action='copy-link'>Copy link</button>" +
          "<button type='button' role='menuitem' class='thread__mitem thread__mitem--danger' data-action='delete'>Delete</button>" +
          "</div>"
        : "") +

      "<div class='thread__pin'>" +
      "<span class='thread__author'>" + esc(pin.author && pin.author.name || "Anonymous") + "</span>" +
      "<span class='thread__time'>" + esc(relTime(pin.createdAt)) + "</span>" +
      (t.resolved ? "<span class='thread__badge'>Resolved</span>" : "") +
      "</div>" +
      "<p class='thread__body'>" + esc(pin.body) + "</p>" +
      renderReplies(t.replies) +
      "<div class='thread__actions'>" +
      "<button type='button' class='thread__act' data-stop data-action='reply'>Reply</button>" +
      "</div>" +
      renderReplyForm(pin.pinId) +
      "</div>";
  }

  function renderEmpty(tab) {
    if (tab === "resolved") {
      return "<div class='rail__empty'>" +
        "<strong>No resolved comments</strong>" +
        "Threads you mark resolved will collect here." +
        "</div>";
    }
    return "<div class='rail__empty'>" +
      "<strong>No comments yet</strong>" +
      "Press <kbd style='padding:2px 6px;border-radius:3px;background:rgba(255,255,255,.08);color:#c3ccff;font-size:11px'>C</kbd> then click anywhere to add a comment." +
      "</div>";
  }

  /* ── overlay markers ──────────────────────────────────────────── */

  // 1–2 char author-initials tag, so a shell with many commenters still
  // reads at a glance. Falls back to "?" when the record is anon.
  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function renderMarkers(threads) {
    // Only show markers when the rail is open
    var railOpen = host.classList.contains("rail-open");
    if (!railOpen) {
      markerHost.innerHTML = "";
      return;
    }

    // Filter by shell (index/admin/checkout pages) - pins are tied to the HTML page
    var currentShell = SHELL || "";

    // Filter threads: match current shell, only show open OR resolved on resolved tab.
    // Always show the focused pin even if it would normally be filtered out.
    var filtered = threads.filter(function (t) {
      // Always show focused pin
      if (view.focusPinId === t.pin.pinId) return true;
      // Shell filter: only show pins from the current page
      if (t.pin.shell && t.pin.shell !== currentShell) return false;
      // Resolution filter: open comments always visible, resolved only on resolved tab
      if (!t.resolved) return true;
      return view.tab === "resolved";
    });

    // Anchors are document-relative fractions (0..1 of scrollWidth/Height).
    // The overlay is fixed to the viewport, so each marker needs its
    // pixel position converted to viewport-space:  docPx - scrollY.
    var pageW = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    var pageH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    var sx = window.scrollX, sy = window.scrollY;
    var html = filtered.map(function (t) {
      var a = t.pin.anchor;
      if (!a || typeof a.relX !== "number" || typeof a.relY !== "number") return "";
      var docX = a.relX * pageW;
      var docY = a.relY * pageH;
      var vx = (docX - sx).toFixed(1);
      var vy = (docY - sy).toFixed(1);
      var cls = "marker" + (t.resolved ? " marker--resolved" : "") +
        (view.focusPinId === t.pin.pinId ? " marker--focus" : "");
      return "<button type='button' class='" + cls + "' data-marker='" + esc(t.pin.pinId) +
        "' style='left:" + vx + "px;top:" + vy + "px' " +
        "title='" + esc((t.pin.author && t.pin.author.name || "Anonymous") + " — " + t.pin.body.slice(0, 80)) + "'>" +
        esc(initials(t.pin.author && t.pin.author.name)) +
        "</button>";
    }).join("");

    // Add a preview marker when composer is open (Figma-style)
    if (view.composer && view.composer.anchor) {
      var user = currentUser();
      var a = view.composer.anchor;
      var docX = a.relX * pageW;
      var docY = a.relY * pageH;
      var vx = (docX - sx).toFixed(1);
      var vy = (docY - sy).toFixed(1);
      html += "<div class='marker' style='left:" + vx + "px;top:" + vy + "px'>" +
        esc(initials(user.name)) + "</div>";
    }

    markerHost.innerHTML = html;
  }

  /* ── floating pin composer ─────────────────────────────────────── */

  function renderComposer() {
    // Wipe any previous composer node — one at a time. Composer lives
    // as an overlay sibling of the markers, positioned in viewport coords.
    var existing = root.querySelector(".composer");
    if (existing) existing.remove();
    if (!view.composer) return;

    var c = view.composer;
    // Position the composer to the LEFT of the pin so it's less likely to
    // appear under the comments rail. If too close to the left edge, flip right.
    var flipRight = c.x < 360;
    var el = document.createElement("div");
    el.className = "composer";
    el.style.left = c.x + "px";
    el.style.top = c.y + "px";
    // Default: to the left. Flip right only when close to left edge.
    el.style.transform = flipRight ? "translate(14px,-6px)" : "translate(calc(-100% - 14px),-6px)";
    el.innerHTML =
      "<textarea data-composer-input placeholder='Comment on this spot…' aria-label='New comment'>" + esc(c.draft || "") + "</textarea>" +
      "<div class='composer__row'>" +
      "<button type='button' class='composer__btn' data-composer-cancel>Cancel</button>" +
      "<button type='button' class='composer__btn composer__btn--primary' data-composer-submit" +
      ((c.draft || "").trim() ? "" : " disabled") + ">Post</button>" +
      "</div>";
    overlay.appendChild(el);

    // Autofocus + move caret to end on first mount and after re-renders.
    var ta = el.querySelector("[data-composer-input]");
    if (ta) {
      ta.focus();
      try { ta.setSelectionRange((c.draft || "").length, (c.draft || "").length); } catch (e) {}
    }
  }

  /* ── name prompt (first-time user) ──────────────────────────────── */

  function renderNamePrompt() {
    var existing = root.querySelector(".name-prompt");
    if (existing) existing.remove();
    if (!view.namePrompt) return;

    var p = view.namePrompt;
    var flipRight = p.x < 360;
    var el = document.createElement("div");
    el.className = "composer name-prompt";
    el.style.left = p.x + "px";
    el.style.top = p.y + "px";
    el.style.transform = flipRight ? "translate(14px,-6px)" : "translate(calc(-100% - 14px),-6px)";
    el.innerHTML =
      "<p class='composer__where' style='margin-bottom:4px;font-weight:600;color:#f4f4f6'>What's your name?</p>" +
      "<p style='margin:0 0 8px;font-size:12px;line-height:1.4;color:#c2c2cb'>So we know who wrote this comment</p>" +
      "<input type='text' data-name-input placeholder='Your name' aria-label='Your name' value='" + esc(p.draft || "") + "' " +
      "style='width:100%;padding:6px 8px;border:none;border-radius:6px;background:rgba(255,255,255,.04);color:#eef0f6;font:inherit;outline:none' />" +
      "<div class='composer__row'>" +
      "<button type='button' class='composer__btn' data-name-cancel>Cancel</button>" +
      "<button type='button' class='composer__btn composer__btn--primary' data-name-submit" +
      ((p.draft || "").trim() ? "" : " disabled") + ">Continue</button>" +
      "</div>";
    overlay.appendChild(el);

    var input = el.querySelector("[data-name-input]");
    if (input) {
      input.focus();
      input.addEventListener("focus", function () {
        this.style.background = "rgba(255,255,255,.06)";
        this.style.boxShadow = "0 0 0 1px #5cc8a0 inset";
      });
      input.addEventListener("blur", function () {
        this.style.background = "rgba(255,255,255,.04)";
        this.style.boxShadow = "none";
      });
    }
  }

  function render() {
    var threads = toThreads(getRecords());
    var open = threads.filter(function (t) { return !t.resolved; });
    var resolved = threads.filter(function (t) { return t.resolved; });

    // Header pill count reflects open threads only — resolved ones are
    // archive, not an outstanding-work signal.
    var openN = open.length;
    headCount.textContent = String(openN);

    var list = view.tab === "resolved" ? resolved : open;
    // Drop a stale reply composer if its thread is no longer visible.
    if (view.replyOpenFor && !list.some(function (t) { return t.pin.pinId === view.replyOpenFor; })) {
      view.replyOpenFor = null;
      view.replyDraft = "";
    }
    // Same rule for the kebab menu — a deleted thread must not leave a
    // ghost menu-open flag around that reopens on the next repaint.
    if (view.menuOpenFor && !list.some(function (t) { return t.pin.pinId === view.menuOpenFor; })) {
      view.menuOpenFor = null;
    }
    railBody.innerHTML = list.length ? list.map(renderThread).join("") : renderEmpty(view.tab);

    // Markers paint every thread (resolved just dim) so the shell shows
    // the full pin population regardless of which tab is up.
    renderMarkers(threads);
    renderComposer();
    renderNamePrompt();

    // Restore focus + caret to the reply composer after re-render, so
    // typing → subscribe → re-render doesn't yank the user's cursor.
    if (view.replyOpenFor) {
      var ta = railBody.querySelector("[data-thread='" + view.replyOpenFor + "'] [data-reply-input]");
      if (ta) {
        ta.focus();
        try { ta.setSelectionRange(view.replyDraft.length, view.replyDraft.length); } catch (e) {}
      }
    }
  }

  /* ──────────────────────── action wiring ─────────────────────────── */

  function findThreadId(el) {
    while (el && el !== railBody) {
      if (el.dataset && el.dataset.thread) return el.dataset.thread;
      el = el.parentNode;
    }
    return null;
  }

  // Walk up from a click target to the nearest ancestor with [data-stop].
  // Anything inside a data-stop subtree does NOT trigger card navigation.
  function isStopScope(el, root) {
    while (el && el !== root) {
      if (el.hasAttribute && el.hasAttribute("data-stop")) return true;
      el = el.parentNode;
    }
    return false;
  }

  // Highlight a pin across BOTH surfaces (marker on the shell, card in
  // the rail) so the eye tracks between them. When shell adapters are
  // registered, this also restores the app state the pin was captured
  // in (route, opened panels, etc.) BEFORE the flash — so the marker
  // fires on the right screen, not the previous one.
  var focusClearTimer = null;
  function navigateToPin(pinId) {
    // Look up the thread to know which tab it belongs on. If it's on the
    // opposite tab, flip so the highlighted card is actually visible.
    var t = toThreads(getRecords()).filter(function (x) { return x.pin.pinId === pinId; })[0];
    if (!t) return;

    // Cross-shell navigation: if the pin belongs to a different shell,
    // construct the target URL and do a full page navigation.
    var pinShell = t.pin.shell || "";
    if (pinShell && pinShell !== SHELL && PROJECT && REV && ROOT) {
      // Construct target: /project/rev/shell/ → the shell's index.html
      var targetUrl = new URL(PROJECT + "/" + REV + "/" + pinShell + "/index.html#pin=" + pinId, ROOT).href;
      location.href = targetUrl;
      return;
    }

    var wantTab = t.resolved ? "resolved" : "open";
    if (view.tab !== wantTab) {
      view.tab = wantTab;
      tabs.forEach(function (b) {
        var on = b.dataset.tab === wantTab;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    // Update URL hash so cross-page navigation preserves the focus
    if (history.replaceState) {
      history.replaceState(null, "", "#pin=" + pinId);
    } else {
      location.hash = "#pin=" + pinId;
    }

    view.menuOpenFor = null;
    view.focusPinId = pinId;
    render();
    clearTimeout(focusClearTimer);

    // Scroll the rail card first — it's inside our own DOM and always
    // available. State replay lives on the shell, not the rail.
    var card = railBody.querySelector("[data-thread='" + pinId + "']");
    if (card && card.scrollIntoView) {
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }

    // Restore shell state (route, opened panels…) then flash the marker.
    // applyAdapterState resolves synchronously when no adapters are
    // registered, so this stays a single microtask in that path.
    applyAdapterState(t.pin.state).then(function () {
      // Wait one animation frame after apply so any newly-mounted shell
      // DOM lays out before we position/pulse the marker. Repositioning
      // happens through the queued render — anchors are document-relative,
      // and DOM changes typically trigger `resize`/`scroll` events that
      // hit our repaint queue. Fallback: force a repaint of our markers.
      requestAnimationFrame(function () {
        renderMarkers(toThreads(getRecords()));
        var m = markerHost.querySelector("[data-marker='" + pinId + "']");
        if (m && m.animate) {
          m.animate(
            [{ transform: "translate(-50%,-50%) scale(1)" }, { transform: "translate(-50%,-50%) scale(1.35)" }, { transform: "translate(-50%,-50%) scale(1)" }],
            { duration: 480, easing: "cubic-bezier(.4,0,.2,1)" }
          );
        }
      });
    });

    focusClearTimer = setTimeout(function () {
      view.focusPinId = null;
      render();
    }, 1600);
  }

  function copyPinLink(pinId) {
    // #pin=<uuid> is a hash-only tail, so it survives the SPA's own router.
    // Stage 2 will read this on load, apply the seed, and scroll to the pin.
    var url = location.origin + location.pathname + location.search + "#pin=" + pinId;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(function () {});
    }
  }

  function deleteThread(pinId) {
    if (!confirm("Delete this comment and its replies?")) return;
    // Clear view state BEFORE store.remove — store.remove broadcasts
    // synchronously and render() reads these flags. Fixing view state
    // after would let the first post-remove render paint a menu open
    // over a now-nonexistent thread (self-heals on next pass, but
    // that's a flicker we don't need).
    view.menuOpenFor = null;
    if (view.replyOpenFor === pinId) { view.replyOpenFor = null; view.replyDraft = ""; }
    txRemove(pinId);
  }

  // Find the nearest ancestor with [data-action] up to (but not past) the
  // railBody. Guards against event.target being a nested SVG/child element
  // that happens to be inside a delegated action button.
  function findAction(el) {
    while (el && el !== railBody) {
      if (el.dataset && el.dataset.action) return el;
      el = el.parentNode;
    }
    return null;
  }

  railBody.addEventListener("click", function (e) {
    var t = e.target;
    var threadId = findThreadId(t);
    if (!threadId) return;
    var actionEl = findAction(t);
    var action = actionEl && actionEl.dataset.action;

    // Action buttons live inside [data-stop] wrappers, so their clicks
    // don't reach the "navigate" branch below.
    if (action === "reply") {
      view.replyOpenFor = view.replyOpenFor === threadId ? null : threadId;
      view.replyDraft = "";
      view.menuOpenFor = null;
      render();
      return;
    }
    if (action === "toggle-resolve") {
      var threads = toThreads(getRecords());
      var t2 = threads.filter(function (x) { return x.pin.pinId === threadId; })[0];
      if (!t2) return;
      txAdd(makeResolution(threadId, { unresolve: t2.resolved, surface: t2.pin.surface }));
      return;
    }
    if (action === "toggle-menu") {
      view.menuOpenFor = view.menuOpenFor === threadId ? null : threadId;
      render();
      return;
    }
    if (action === "copy-link") { copyPinLink(threadId); view.menuOpenFor = null; render(); return; }
    if (action === "delete")    { deleteThread(threadId); return; }

    if (t.hasAttribute && t.hasAttribute("data-reply-cancel")) {
      view.replyOpenFor = null; view.replyDraft = ""; render(); return;
    }
    if (t.hasAttribute && t.hasAttribute("data-reply-submit")) {
      submitReply(threadId); return;
    }

    // Fallthrough — a bare click inside the card that DIDN'T land in a
    // data-stop scope means "navigate to this pin". Ignored on resolved
    // threads to avoid accidental jumps while scrubbing the archive.
    if (isStopScope(t, railBody)) return;
    navigateToPin(threadId);
  });

  // Keyboard activation on the card itself. role=button + tabindex=0 gets
  // us focus; Enter/Space then behave like a click. Focus inside a nested
  // control (Reply, textarea…) doesn't reach here because those handle
  // their own key events (Reply is a real <button>).
  railBody.addEventListener("keydown", function (e) {
    var t = e.target;
    if (!(t.classList && t.classList.contains("thread"))) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      var id = t.dataset && t.dataset.thread;
      if (id) navigateToPin(id);
    }
  });

  // Click outside any thread menu → close it. Listener lives on the rail
  // root so it also fires for clicks on the header, tabs, and empty area.
  rail.addEventListener("click", function (e) {
    if (view.menuOpenFor == null) return;
    // If the click IS inside the currently-open menu (or its trigger),
    // the railBody handler above will manage state — skip here.
    var el = e.target;
    while (el && el !== rail) {
      if (el.hasAttribute && el.hasAttribute("data-stop")) return;
      el = el.parentNode;
    }
    view.menuOpenFor = null;
    render();
  });

  // Global Esc closes menus, add-mode, and the pin composer in that order
  // of priority. The rail itself has no top-level Esc handler so this
  // doesn't fight the reply composer's own Esc-to-cancel (which runs
  // on the textarea and calls stopPropagation? — it doesn't, but its
  // e.preventDefault happens first inside the textarea handler which
  // clears state, so this handler just short-circuits.)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (view.menuOpenFor != null) { view.menuOpenFor = null; render(); return; }
    if (view.composer)             { closeComposer(); return; }
    if (view.addMode)              { setAddMode(false); return; }
  });

  // Global hotkeys — Figma-style. Both bail when the user is typing so we
  // never hijack normal text input. Text-input detection walks the shadow
  // boundary too (our own reply/composer textareas live in Shadow DOM).
  function isEditingTarget() {
    var a = document.activeElement;
    while (a && a.shadowRoot && a.shadowRoot.activeElement) {
      a = a.shadowRoot.activeElement;
    }
    if (!a) return false;
    var tag = a.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (a.isContentEditable) return true;
    return false;
  }
  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    if (e.altKey || e.shiftKey) return; // reserved combos are not ours
    if (isEditingTarget()) return;

    // Cmd/Ctrl + . — toggle the proto-kit banner. No-op if the banner
    // isn't loaded (comment surface works standalone too).
    if ((e.metaKey || e.ctrlKey) && e.key === ".") {
      if (window.protoKitBanner && window.protoKitBanner.toggle) {
        window.protoKitBanner.toggle();
        e.preventDefault();
      }
      return;
    }

    // Plain C — binary toggle matching Figma's C-for-comment: rail closed
    // means "comment mode off," rail open means "comment mode on with
    // click-to-drop armed." A single press flips whichever direction.
    if (!e.metaKey && !e.ctrlKey && (e.key === "c" || e.key === "C")) {
      if (host.classList.contains("rail-open")) {
        api.close();
      } else {
        api.open();
        setAddMode(true);
      }
      e.preventDefault();
    }
  });

  /* ── add-mode toggle + overlay click capture ─────────────────── */

  function setAddMode(on) {
    if (view.addMode === on) return;
    view.addMode = on;
    host.classList.toggle("add-mode", on);
    addHint.hidden = !on;
    // NOTE: we deliberately do NOT clear view.composer here — the
    // drop-pin flow sets composer THEN calls setAddMode(false) to leave
    // add-mode, which would immediately null the just-placed composer.
    // Cancelling a half-typed composer happens through Esc → closeComposer().
    render();
  }

  // Walk up from a target and describe its most useful container as a
  // "where did they click" breadcrumb. Prefers explicit hints
  // (data-comment-surface, aria-label, id) before falling back to tag.
  // Kept tiny; real anchor scope resolution lands with the shell adapter.
  function describeSurface(el) {
    var out = [];
    var seen = 0;
    while (el && el.nodeType === 1 && seen < 4) {
      var name = null;
      if (el.dataset && el.dataset.commentSurface) name = el.dataset.commentSurface;
      else if (el.getAttribute) {
        name = el.getAttribute("aria-label") ||
               el.getAttribute("data-testid") ||
               (el.id ? "#" + el.id : null);
      }
      if (name && out.indexOf(name) === -1) { out.unshift(name); seen++; }
      el = el.parentElement;
    }
    return out.join(" / ");
  }

  overlay.addEventListener("click", function (e) {
    if (!view.addMode) return;
    e.preventDefault();
    e.stopPropagation();

    var x = e.clientX, y = e.clientY;

    // Check if the user has set a display name. If not, show the name
    // prompt first before letting them drop a pin.
    var user = currentUser();
    if (user.name === "You") {
      view.namePrompt = { x: x, y: y, draft: "" };
      render();
      return;
    }

    // Anchor: DOCUMENT-relative fraction so pins move with the page
    // when it scrolls (a shell taller than the viewport places pins
    // by page position, not screen position). Window resize still
    // reflows proportionally since the numerator is the ratio.
    var pageW = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    var pageH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    var relX = (x + window.scrollX) / pageW;
    var relY = (y + window.scrollY) / pageH;

    // Discover the shell element under the click so we can describe it.
    // Hide the overlay for one hit-test call — otherwise the overlay is
    // always what elementFromPoint returns.
    overlay.style.pointerEvents = "none";
    var beneath = document.elementFromPoint(x, y);
    overlay.style.pointerEvents = "";

    var surface = describeSurface(beneath) || "";

    view.composer = {
      x: x, y: y,
      anchor: { scope: "surface", container: null, relX: relX, relY: relY },
      surface: surface,
      draft: "",
      committed: false,
    };
    // Keep add-mode enabled so the cursor stays as the comment icon.
    // The composer will capture focus, and after submit we stay in add mode
    // so the user can immediately place another comment.
    render();
  });

  /* ── composer: input, submit, cancel ────────────────────────── */

  function closeComposer() {
    view.composer = null;
    render();
  }

  function submitComposer() {
    var c = view.composer;
    if (!c) return;
    var body = (c.draft || "").trim();
    if (!body) return;
    var anchor = c.anchor;
    var surface = c.surface;
    // Snapshot shell state (route, opened panels, whatever adapters expose)
    // so navigate-to-pin can restore it. `state` is null when no adapter
    // registered — pins still work, just without state replay.
    // We capture AT SUBMIT, not at composer-open: the user may have
    // navigated between opening the composer and pressing Enter, and the
    // "where I made this comment" is best represented by the submit moment.
    var state = captureAdapterState();
    // Clear composer BEFORE store.add — same ordering hazard as
    // submitReply (the store's synchronous broadcast triggers render,
    // and a still-open composer would repaint over the fresh marker).
    view.composer = null;
    txAdd(makePin({ body: body, anchor: anchor, surface: surface, state: state }));
    // Re-enable add mode immediately so the user can place another comment
    // without having to reopen the panel or press C again.
    setAddMode(true);
  }

  // Delegated listeners on the overlay for composer children. Composer
  // markup is rewritten each render(), so per-node binding would leak.
  overlay.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t.hasAttribute)) return;
    if (t.hasAttribute("data-composer-cancel")) { e.stopPropagation(); closeComposer(); return; }
    if (t.hasAttribute("data-composer-submit")) { e.stopPropagation(); submitComposer(); return; }
  }, true); // capture: run before the add-mode listener above swallows it

  overlay.addEventListener("input", function (e) {
    if (!(e.target && e.target.hasAttribute && e.target.hasAttribute("data-composer-input"))) return;
    if (!view.composer) return;
    var prevEmpty = !(view.composer.draft || "").trim();
    view.composer.draft = e.target.value;
    var nowEmpty = !(view.composer.draft || "").trim();
    if (prevEmpty !== nowEmpty) {
      var btn = overlay.querySelector("[data-composer-submit]");
      if (btn) btn.disabled = nowEmpty;
    }
  });

  overlay.addEventListener("keydown", function (e) {
    if (!(e.target && e.target.hasAttribute)) return;
    if (e.target.hasAttribute("data-composer-input")) {
      if (e.key === "Enter") {
        e.preventDefault();
        submitComposer();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeComposer();
      }
    }
    if (e.target.hasAttribute("data-name-input")) {
      if (e.key === "Enter") {
        e.preventDefault();
        submitNamePrompt();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeNamePrompt();
      }
    }
  });

  /* ── name prompt: input, submit, cancel ─────────────────────── */

  function closeNamePrompt() {
    view.namePrompt = null;
    render();
  }

  function submitNamePrompt() {
    if (!view.namePrompt) return;
    var name = (view.namePrompt.draft || "").trim();
    if (!name) return;

    // Save to localStorage
    try { localStorage.setItem(LS_DISPLAY_NAME, name); } catch (e) {}

    // Clear the prompt and re-enter add mode so they can place the pin
    var x = view.namePrompt.x, y = view.namePrompt.y;
    view.namePrompt = null;
    setAddMode(true);
    render();
  }

  overlay.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t.hasAttribute)) return;
    if (t.hasAttribute("data-name-cancel")) {
      e.stopPropagation();
      closeNamePrompt();
      return;
    }
    if (t.hasAttribute("data-name-submit")) {
      e.stopPropagation();
      submitNamePrompt();
      return;
    }
  }, true);

  overlay.addEventListener("input", function (e) {
    if (!(e.target && e.target.hasAttribute && e.target.hasAttribute("data-name-input"))) return;
    if (!view.namePrompt) return;
    var prevEmpty = !(view.namePrompt.draft || "").trim();
    view.namePrompt.draft = e.target.value;
    var nowEmpty = !(view.namePrompt.draft || "").trim();
    if (prevEmpty !== nowEmpty) {
      var btn = overlay.querySelector("[data-name-submit]");
      if (btn) btn.disabled = nowEmpty;
    }
  });

  /* ── marker clicks: navigate ────────────────────────────────── */

  markerHost.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== markerHost) {
      if (t.dataset && t.dataset.marker) {
        e.stopPropagation();
        // Auto-open the rail so replies + resolve are one click away.
        api.open();
        navigateToPin(t.dataset.marker);
        return;
      }
      t = t.parentNode;
    }
  });

  // Track draft text without re-rendering on every keystroke — we only
  // repaint when the submit button's enabled state needs to flip.
  railBody.addEventListener("input", function (e) {
    if (!(e.target && e.target.hasAttribute("data-reply-input"))) return;
    var prevEmpty = !view.replyDraft.trim();
    view.replyDraft = e.target.value;
    var nowEmpty = !view.replyDraft.trim();
    if (prevEmpty !== nowEmpty) {
      var btn = railBody.querySelector("[data-reply-submit]");
      if (btn) btn.disabled = nowEmpty;
    }
  });

  // Cmd/Ctrl+Enter → submit, Esc → cancel. Matches most inline composers.
  railBody.addEventListener("keydown", function (e) {
    if (!(e.target && e.target.hasAttribute("data-reply-input"))) return;
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submitReply(view.replyOpenFor);
    } else if (e.key === "Escape") {
      e.preventDefault();
      view.replyOpenFor = null; view.replyDraft = ""; render();
    }
  });

  function submitReply(threadId) {
    var body = (view.replyDraft || "").trim();
    if (!threadId || !body) return;
    // Clear view state BEFORE store.add — the store's broadcast triggers
    // render() synchronously, and render reads view.replyOpenFor/Draft.
    // If we reset after, that render sees the pre-submit state and
    // repaints an open composer pre-filled with the just-sent text.
    view.replyOpenFor = null;
    view.replyDraft = "";
    txAdd(makeReply(threadId, { body: body, surface: "" }));
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      view.tab = tab.dataset.tab;
      tabs.forEach(function (t2) {
        var on = t2 === tab;
        t2.classList.toggle("on", on);
        t2.setAttribute("aria-selected", on ? "true" : "false");
      });
      // Switching tabs closes any inline reply — the draft belongs to the
      // thread it was opened on, not to whatever thread happens to be at
      // that scroll position on the next tab. Kebab menu closes too.
      view.replyOpenFor = null;
      view.replyDraft = "";
      view.menuOpenFor = null;
      render();
    });
  });

  railClose.addEventListener("click", function () { api.close(); });

  // ── deep link: #pin=<uuid> opens the rail and focuses the pin ───────
  // Read hash on first paint AND on hashchange, so pasting a Copy-link
  // URL into an already-open tab still navigates. The hash is left in
  // place so reload reproduces the same focused state.
  //
  // Late arrival: if the target pin isn't in the store when the hash is
  // first read (an async transport hasn't hydrated yet), we remember the
  // intent and re-check on every store change until either the pin
  // appears or the user changes the hash.
  var pendingFocusPinId = null;
  function focusFromHash() {
    var m = /(?:^|[#&])pin=([^&]+)/.exec(location.hash || "");
    if (!m) { pendingFocusPinId = null; return; }
    var pinId = decodeURIComponent(m[1]);
    var exists = toThreads(getRecords()).some(function (t) { return t.pin.pinId === pinId; });
    if (!exists) {
      pendingFocusPinId = pinId;
      return;
    }
    pendingFocusPinId = null;
    api.open();
    navigateToPin(pinId);
  }
  window.addEventListener("hashchange", focusFromHash);
  // Retry-on-cache-change hook — any refresh may bring the target pin in.
  window.addEventListener(CHANGE_EVENT, function () {
    if (!pendingFocusPinId) return;
    if (!toThreads(getRecords()).some(function (t) { return t.pin.pinId === pendingFocusPinId; })) return;
    var id = pendingFocusPinId;
    pendingFocusPinId = null;
    api.open();
    navigateToPin(id);
  });

  // Kick the transport for the first time — populates the cache and
  // calls render(). If the host page has set
  // window.protoKitCommentsConfig.transport = "github-mock" (or any
  // other supported name) before this script loaded, honor it here.
  var cfg = (window.protoKitCommentsConfig || {});
  var initial = cfg.transport === "github-mock" ? makeGithubMockTransport() : localTransport;
  initTransport(initial);

  // Scroll + resize move the shell under the fixed overlay; markers need
  // to follow. rAF-throttled so a burst of scroll events collapses into
  // one paint. Full re-render is fine — the pin count is small and the
  // rest of the page doesn't change.
  var repaintQueued = false;
  function queueRepaint() {
    if (repaintQueued) return;
    repaintQueued = true;
    requestAnimationFrame(function () {
      repaintQueued = false;
      renderMarkers(toThreads(getRecords()));
    });
  }
  window.addEventListener("scroll", queueRepaint, { passive: true });
  window.addEventListener("resize", queueRepaint);
  // NOTE: initial focusFromHash() runs at the very bottom of the IIFE —
  // it references `api`, which isn't assigned until the public surface
  // block below. hashchange listener is fine (async).

  /* ───────────────────────── public surface ───────────────────────── */

  // Small, deliberate. Overlay/composer/feed already write via txAdd/txRemove;
  // consumers read via list() + subscribe() which pull from the cache the
  // active transport feeds. Swap transports with setTransport().
  var api = {
    // Environment context, useful for debugging in devtools.
    context: {
      root: ROOT ? ROOT.href : null,
      project: PROJECT,
      rev: REV,
      shell: SHELL,
      revKey: REV_KEY,
      get transport() { return transport.name; },
    },
    // Record factories.
    makePin: makePin,
    makeReply: makeReply,
    makeResolution: makeResolution,
    // Read + subscribe. list() is synchronous — it hits the cache.
    list: getRecords,
    subscribe: function (cb) {
      var handler = function () { cb(); };
      window.addEventListener(CHANGE_EVENT, handler);
      return function () { window.removeEventListener(CHANGE_EVENT, handler); };
    },
    toThreads: toThreads,
    // Write.
    add: txAdd,
    // Register a shell adapter. Adapters own state capture/replay: when
    // a pin is dropped, `captureSeed()` snapshots the shell's UI state,
    // and when navigating to that pin later, `applySeed(seed)` restores it.
    // Returns an unregister function.
    //   registerShellAdapter({
    //     id: "slack-route",                       // required, unique
    //     captureSeed: () => ({ path: location.pathname }),
    //     applySeed:   (s) => history.pushState({}, "", s.path),
    //   })
    registerShellAdapter: registerShellAdapter,
    // Transport swap. Accepts a transport instance or one of the known
    // names ("local" | "github-mock"). Emits CHANGE_EVENT after the new
    // transport's list() resolves.
    setTransport: function (nameOrTransport) {
      var next = nameOrTransport;
      if (typeof nameOrTransport === "string") {
        next = nameOrTransport === "github-mock" ? makeGithubMockTransport() : localTransport;
      }
      initTransport(next);
    },
    // Local dev helpers, marked so future us doesn't ship them as UI:
    _local: {
      clear: function () {
        var out = transport.clear ? transport.clear() : undefined;
        if (out && typeof out.then === "function") {
          out.catch(function (e) { if (window.console) console.warn("[proto-kit] transport.clear failed", e); });
        }
      },
      setDisplayName: function (n) {
        try { localStorage.setItem(LS_DISPLAY_NAME, String(n || "")); } catch (e) {}
      },
      serialize: serialize,
      parse: parse,
    },
    // UI toggles. Aria stays in sync so the rail is properly hidden from
    // assistive tech when closed. Persists state to localStorage so the
    // rail stays open across page navigations.
    open: function () {
      host.classList.add("rail-open");
      rail.setAttribute("aria-hidden", "false");
      // Enable add mode whenever the rail opens — the user should always
      // be able to click to add a comment when the panel is visible.
      setAddMode(true);
      try { localStorage.setItem(LS_RAIL_OPEN, "true"); } catch (e) {}
    },
    close: function () {
      host.classList.remove("rail-open");
      rail.setAttribute("aria-hidden", "true");
      view.replyOpenFor = null;
      view.replyDraft = "";
      view.menuOpenFor = null;
      // Disarm add-mode so the cursor reverts to the default arrow —
      // otherwise closing the rail leaves the page in click-to-drop mode.
      setAddMode(false);
      try { localStorage.setItem(LS_RAIL_OPEN, "false"); } catch (e) {}
      render();
    },
  };

  // ── external toggle contract (`commentsmodetoggle`) ─────────────────
  // The proto-kit banner (and any other host chrome) toggles comments
  // via a window event: `commentsmodetoggle` with `detail.active`.
  // Mirror our rail state to that contract in both directions, without
  // re-broadcasting our own events (avoids a feedback loop).
  var COMMENTS_MODE_EVENT = "commentsmodetoggle";
  var _mirroringExternalToggle = false;
  window.addEventListener(COMMENTS_MODE_EVENT, function (e) {
    var active = !!(e && e.detail && e.detail.active);
    _mirroringExternalToggle = true;
    if (active) api.open(); else api.close();
    _mirroringExternalToggle = false;
  });
  var _apiOpen = api.open, _apiClose = api.close;
  api.open = function () {
    _apiOpen();
    if (!_mirroringExternalToggle) {
      window.dispatchEvent(new CustomEvent(COMMENTS_MODE_EVENT, { detail: { active: true } }));
    }
  };
  api.close = function () {
    _apiClose();
    if (!_mirroringExternalToggle) {
      window.dispatchEvent(new CustomEvent(COMMENTS_MODE_EVENT, { detail: { active: false } }));
    }
  };

  window.protoKitComments = api;

  // Restore rail state from localStorage so it stays open across page navigations
  try {
    var wasOpen = localStorage.getItem(LS_RAIL_OPEN) === "true";
    if (wasOpen) api.open();
  } catch (e) {}

  // Now that `api` exists, honor any #pin=<uuid> hash present at load.
  // hashchange listener registered earlier already handles later updates.
  focusFromHash();
})();
