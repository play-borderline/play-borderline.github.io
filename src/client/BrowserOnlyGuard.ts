// Borderline: in the browser-only build there is no game or API server.
// Requests to other origins and game-server WebSockets fail immediately, without
// touching the network, so nothing is sent to third-party servers.
import { BROWSER_ONLY } from "./Offline";

if (BROWSER_ONLY && typeof window !== "undefined") {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    let url: URL;
    try {
      url = new URL(raw, location.href);
    } catch {
      return Promise.reject(new TypeError("Borderline: offline build"));
    }
    // Only this site's own files: no other origins and no game/API server paths.
    if (url.origin !== location.origin || /\/(api|w\d+)\//.test(url.pathname)) {
      return Promise.reject(new TypeError("Borderline: offline build"));
    }
    return nativeFetch(input, init);
  };

  class OfflineWebSocket extends EventTarget {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;
    readonly CONNECTING = 0;
    readonly OPEN = 1;
    readonly CLOSING = 2;
    readonly CLOSED = 3;
    readyState = 3;
    url: string;
    binaryType: BinaryType = "blob";
    bufferedAmount = 0;
    extensions = "";
    protocol = "";
    onopen: ((ev: Event) => void) | null = null;
    onmessage: ((ev: MessageEvent) => void) | null = null;
    onerror: ((ev: Event) => void) | null = null;
    onclose: ((ev: CloseEvent) => void) | null = null;
    constructor(url: string | URL) {
      super();
      this.url = String(url);
      setTimeout(() => {
        const err = new Event("error");
        this.onerror?.(err);
        this.dispatchEvent(err);
        const close = new CloseEvent("close", { code: 1006, wasClean: false });
        this.onclose?.(close);
        this.dispatchEvent(close);
      }, 0);
    }
    send(): void {}
    close(): void {}
  }
  (window as unknown as { WebSocket: unknown }).WebSocket = OfflineWebSocket;
}

// Hide everything that needs a game/account server or points to TERRON's own
// services (store, accounts, clans, news, apps, chat, its terms and privacy).
if (BROWSER_ONLY && typeof document !== "undefined") {
  document.documentElement.classList.add("browser-only");
  const style = document.createElement("style");
  style.textContent = `
html.browser-only :is(
  [data-page="page-news"], [data-page="page-shop"], [data-page="page-leaderboard"],
  [data-page="page-clan"], [data-page="page-friends"], [data-page="page-propaganda"],
  [data-page="page-account"], [data-page="page-profile"],
  news-box, android-promo, .play-cta,
  a[href="/stats"], a[href^="https://t.me/"], a[href*="play.google.com"],
  a[href*="apps.apple.com"], a[href="/download"], a[href="/terms"],
  a[href="/privacy"], a[href="/glory"], a[href*="terron.io"],
  [data-bl="account"], .bl-account
) { display: none !important; }
/* Home: the singleplayer card sizes to its text, so Play stays on screen. */
html.browser-only .bl-intro { height: auto !important; padding: 32px 24px; }
@media (max-height: 500px) {
  html.browser-only .bl-intro { padding: 12px 16px; gap: 4px; }
}
/* Phones held sideways: shrink the in-game controls so the map stays visible. */
@media (orientation: landscape) and (max-height: 500px) {
  html.browser-only [data-bl="hud-bottom"],
  html.browser-only game-right-sidebar,
  html.browser-only events-display,
  html.browser-only spawn-tutorial { zoom: 0.75; }
}
/* The decorative HQ stamp only fits beside the menu on wide screens. */
@media (max-width: 1100px), (max-height: 640px) {
  html.browser-only .md-stamp { display: none !important; }
}`;
  document.head.appendChild(style);
}
