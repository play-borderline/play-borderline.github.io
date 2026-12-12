// Borderline in a Claude artifact: the map is drawn with WebGL2. Where the
// window does not allow it, explain that and link to the website instead of
// stopping with a graphics error.
import { artifactBase, IS_ARTIFACT } from "../core/Artifact";
import { setPackedAssets } from "../core/AssetUrls";

const SITE = "https://play-borderline.github.io/";

function hasWebGL2(): boolean {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

if (IS_ARTIFACT && typeof document !== "undefined") {
  document.documentElement.classList.add("in-artifact");
  const style = document.createElement("style");
  style.textContent = `html.in-artifact equal-area-toggle { display: none !important; }`;
  document.head.appendChild(style);

  if (!hasWebGL2()) {
    const card = `
<div style="position:fixed;inset:0;z-index:2147483647;overflow:auto;display:grid;place-items:center;background:#e8e1d3;font-family:system-ui,sans-serif;padding:24px;box-sizing:border-box">
  <div style="max-width:440px;background:#fbf8f2;border:3px solid #1d1b18;border-radius:14px;box-shadow:6px 6px 0 #1d1b18;padding:28px">
    <h1 style="margin:0 0 10px;font-size:30px;letter-spacing:.04em;text-transform:uppercase;color:#1d1b18">Borderline</h1>
    <p style="margin:0 0 20px;color:#4a463f;line-height:1.5">Borderline draws its map with 3D graphics (WebGL&nbsp;2), and this window doesn't allow them. Open it on the Borderline website instead, where it runs in any modern browser.</p>
    <a href="${SITE}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#c8442b;color:#fff;font-weight:800;text-transform:uppercase;letter-spacing:.06em;padding:14px;border:3px solid #1d1b18;border-radius:10px;text-decoration:none">Play on the website</a>
  </div>
</div>`;
    const show = () => {
      document.body.innerHTML = card;
      document.body.style.cssText =
        "margin:0;display:block;width:100%;height:100%";
    };
    if (document.body) show();
    else document.addEventListener("DOMContentLoaded", show, { once: true });
    throw new Error(
      "Borderline needs WebGL 2, which this window does not allow",
    );
  }
}

// Flags ship in eight files (res/flags-0.json … res/flags-7.json). Load them
// before the app renders, so every flag URL the app builds can come from them.
if (IS_ARTIFACT && typeof window !== "undefined") {
  const pack: Record<string, string> = {};
  for (let i = 0; i < 8; i++) {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", `${artifactBase()}/res/flags-${i}.json`, false);
      xhr.send();
      if (xhr.status !== 200) break;
      Object.assign(pack, JSON.parse(xhr.responseText));
    } catch {
      break; // missing flags show blank; the game still runs
    }
  }
  setPackedAssets(pack);
}
