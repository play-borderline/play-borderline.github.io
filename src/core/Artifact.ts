// Borderline: build that runs inside a Claude artifact (files served from a
// sub-path, no server, no service worker). Set with ARTIFACT=1 at build time.
declare const __ARTIFACT__: boolean | undefined;

export const IS_ARTIFACT =
  typeof __ARTIFACT__ !== "undefined" && __ARTIFACT__ === true;

// Taken once at startup: starting a game changes the page's address.
const BASE =
  IS_ARTIFACT && typeof window !== "undefined"
    ? new URL(".", location.href).href.replace(/\/+$/, "")
    : "";

/** The folder this page is served from, without a trailing slash. */
export function artifactBase(): string {
  return BASE;
}
