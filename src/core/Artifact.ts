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

// Claude serves no .bin files, so the Claude build stores each map as gzip
// compressed, base64 text (".bin.txt"). Decode those responses back into bytes
// here, for the page and for the simulation worker alike.
if (IS_ARTIFACT && typeof globalThis.fetch === "function") {
  const baseFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const res = await baseFetch(input, init);
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (!res.ok || !/\.bin\.txt(?:[?#]|$)/.test(url)) return res;
    const text = (await res.text()).trim();
    const raw = atob(text);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const body = new Blob([bytes])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    return new Response(body, {
      status: 200,
      headers: { "Content-Type": "application/octet-stream" },
    });
  };
}
