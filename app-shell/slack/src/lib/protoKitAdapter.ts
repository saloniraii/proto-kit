/**
 * Shell adapter for proto-kit-comments.
 *
 * The comment surface asks a registered shell adapter two things:
 *   • captureSeed() — return a JSON-safe snapshot of "what would I need to
 *     restore this exact view later?"
 *   • applySeed(seed) — restore it.
 *
 * For the Slack shell, the URL (pathname + search + hash) already captures
 * most useful navigation state:
 *   • index.html — SPA state is React-local (activeTab/activePage), not in the
 *     URL, so a pin dropped here restores the current URL only. Deeper capture
 *     would require plumbing into App.tsx state. Not needed today.
 *   • admin.html — the Admin page syncs section/subsection/detailId to the
 *     hash (see Admin.tsx), so URL replay works end-to-end.
 *   • checkout.html — driven entirely by query params (plan/users/org).
 *
 * We also capture window.scrollY so replay lands at the same vertical position.
 */

import { appStore, type AppState } from './appStore';

type ProtoKitAPI = {
  registerShellAdapter?: (adapter: {
    id: string;
    captureSeed: () => unknown;
    applySeed: (seed: any) => void | Promise<void>;
  }) => () => void;
};

declare global {
  interface Window {
    protoKitComments?: ProtoKitAPI;
  }
}

type SlackRouteSeed = {
  page: string;      // "index" | "admin" | "checkout" — the entry HTML
  path: string;      // pathname
  search: string;    // "?foo=bar" including leading "?" or ""
  hash: string;      // "#foo" including leading "#" or ""
  scrollY: number;   // window.scrollY at capture time
};

function currentPage(): string {
  const file = location.pathname.split('/').pop() || '';
  if (file.startsWith('admin')) return 'admin';
  if (file.startsWith('checkout')) return 'checkout';
  return 'index';
}

// Fire hashchange after replaceState so hash-driven listeners (Admin's
// `useEffect(() => onHashChange, [])`) actually run — replaceState alone
// doesn't emit hashchange.
function setHashSilent(nextHash: string) {
  if (location.hash === nextHash) return;
  const url = location.pathname + location.search + nextHash;
  history.replaceState(null, '', url);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

function makeAdapter() {
  return {
    id: 'slack-route',
    captureSeed(): SlackRouteSeed {
      return {
        page: currentPage(),
        path: location.pathname,
        search: location.search,
        hash: location.hash,
        scrollY: window.scrollY,
      };
    },
    applySeed(seed: SlackRouteSeed): void | Promise<void> {
      if (!seed || typeof seed !== 'object') return;

      // Cross-page navigation → full document reload. The `#pin=<uuid>`
      // hash is already in the URL (that's what triggered navigateToPin),
      // so we preserve it: the comment surface picks it back up on the
      // new page and re-runs navigateToPin there.
      const targetPage = seed.page || 'index';
      if (targetPage !== currentPage()) {
        const target = seed.path + seed.search + seed.hash;
        // Preserve #pin= — the surface will re-focus on the new page.
        const m = /(?:^|[#&])pin=([^&]+)/.exec(location.hash);
        const withPin = m
          ? target.replace(/#.*$/, '') + '#pin=' + m[1] + (seed.hash ? seed.hash.replace(/^#/, '&') : '')
          : target;
        location.href = withPin;
        // Return a never-resolving promise so navigateToPin doesn't try to
        // flash a marker before the page reload takes over.
        return new Promise(() => {});
      }

      // Same page — replay hash + scroll. Hash change is what drives the
      // Admin router; on other pages it's a no-op.
      if (seed.hash !== undefined) setHashSilent(seed.hash);
      if (typeof seed.scrollY === 'number') {
        // Defer to next frame so any hash-triggered React setState renders
        // BEFORE we scroll. Otherwise we scroll on the old layout and the
        // freshly-rendered content pushes us elsewhere.
        return new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              window.scrollTo({ top: seed.scrollY, behavior: 'auto' });
              resolve();
            });
          });
        });
      }
    },
  };
}

// Second adapter — for the main App page only, since Admin and Checkout
// don't touch the App store. Captures activeTab/activePage/isSplitViewOpen/
// detailLeadOpen so navigating to a pin restores the channel selection,
// side-panel state, and detail-panel visibility.
function makeAppStateAdapter() {
  return {
    id: 'slack-app-state',
    captureSeed(): AppState {
      // Return a snapshot object — freezing is not necessary since the
      // comment surface JSON-stringifies it into the frontmatter.
      return { ...appStore.getSnapshot() };
    },
    applySeed(seed: Partial<AppState>): void {
      if (!seed || typeof seed !== 'object') return;
      appStore.set(seed);
    },
  };
}

/**
 * Frame-the-prototype behavior: when comment mode is on, reserve room on
 * the right of <body> so the rail parks in vacated space instead of
 * overlaying content. Ported from the LWC shell in
 * damsalem/workforce-scheduling-flow — the body-level `padding-right`
 * transition is in index.css; here we just toggle the class.
 */
function installCommentFraming() {
  window.addEventListener('commentsmodetoggle', (e: Event) => {
    const open = !!(e as CustomEvent).detail?.active;
    document.body.classList.toggle('proto-comments-open', open);
  });
}

/**
 * Register the URL/scroll adapter (all pages) plus the App-state adapter
 * (main app only). Safe to call before the comment surface script has
 * evaluated — we poll for a short window, then give up quietly.
 */
export function registerSlackRouteAdapter() {
  installCommentFraming();

  const adapters: Array<{
    id: string;
    captureSeed: () => unknown;
    applySeed: (seed: any) => void | Promise<void>;
  }> = [makeAdapter()];

  // The App store is only meaningful on index.html — Admin has its own
  // useState + hash sync, and Checkout is driven by query params.
  if (currentPage() === 'index') adapters.push(makeAppStateAdapter());

  const tryRegister = () => {
    const api = window.protoKitComments;
    if (api && typeof api.registerShellAdapter === 'function') {
      adapters.forEach((a) => api.registerShellAdapter!(a));
      return true;
    }
    return false;
  };

  if (tryRegister()) return;

  // Surface script is `<script defer>` and this module is bundled by Vite,
  // so ordering isn't deterministic. Poll briefly.
  let tries = 0;
  const interval = setInterval(() => {
    if (tryRegister() || ++tries > 40) clearInterval(interval);
  }, 25);
}
