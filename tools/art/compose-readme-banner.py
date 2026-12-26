#!/usr/bin/env python3
"""Composes the README banner, the logo mark and the social preview.

    python3 tools/art/compose-readme-banner.py

Does: lays the heading painting, the sigil, the wordmark and the tagline out in one HTML page per
image, then screenshots each page in headless Chromium. Text is set in Manrope (the app's own
variable font, from node_modules/@fontsource-variable/manrope), so the type matches the app.
Reads: docs/assets/readme-hero.png, apps/ui/public/sigil.png, the Manrope woff2.
Writes: docs/assets/readme-banner.png (2400x800), docs/assets/logo.png (256x256, transparent),
docs/assets/social-preview.png (1280x640).

Needs Node and the playwright-core package. Set PLAYWRIGHT_CORE to its folder if the default
(the npx cache) is not there.
"""
import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "docs" / "assets"
PAINTING = ASSETS / "readme-hero.png"
SIGIL = ROOT / "apps" / "ui" / "public" / "sigil.png"
FONT = ROOT / "node_modules" / "@fontsource-variable" / "manrope" / "files" / "manrope-latin-wght-normal.woff2"
PLAYWRIGHT_CORE = os.environ.get(
    "PLAYWRIGHT_CORE",
    str(Path.home() / ".npm" / "_npx" / "9833c18b2d85bc59" / "node_modules" / "playwright-core"),
)

CHARCOAL = "#12141a"
IVORY = "#F0E6D1"
BRASS = "#D4B36B"
TAGLINE = "Raid planning for WoW: Forever communities"

# Every size is written in units of a 1200 px wide banner, so the banner and the social preview share one layout.
BANNER_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: transparent; }
body { width: {W}px; height: {H}px; overflow: hidden; font-family: "Manrope", system-ui, sans-serif; }
.plate {
  position: relative; width: {W}px; height: {H}px; overflow: hidden;
  border-radius: {R}px; background: {CHARCOAL};
}
.art {
  position: absolute; inset: 0;
  background: url("painting.png") 72% 38% / cover no-repeat;
  -webkit-mask-image:
    linear-gradient(90deg, transparent 0%, #000 40%),
    linear-gradient(0deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
  -webkit-mask-composite: source-in;
          mask-image:
    linear-gradient(90deg, transparent 0%, #000 40%),
    linear-gradient(0deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
          mask-composite: intersect;
}
.shade {
  position: absolute; inset: 0;
  background:
    linear-gradient(90deg, {CHARCOAL} 0%, {CHARCOAL} 36%, rgba(18,20,26,.9) 50%, rgba(18,20,26,0) 74%),
    linear-gradient(0deg, rgba(18,20,26,.7) 0%, rgba(18,20,26,0) 30%);
}
.rim {
  position: absolute; inset: 0; border-radius: {R}px;
  box-shadow: inset 0 0 0 1px rgba(212,179,107,.22);
}
.words {
  position: absolute; left: {PADX}px; top: 50%; transform: translateY(-50%);
  display: flex; align-items: center; gap: {GAP}px;
}
.sigil { width: {SIG}px; height: {SIG}px; border-radius: 50%; display: block; flex: none;
  box-shadow: 0 0 {GLOW}px rgba(212,179,107,.28); }
.name { color: {IVORY}; font-weight: 800; font-size: {NAME}px; letter-spacing: -.03em; line-height: 1; }
.name span { color: {BRASS}; }
.tag { color: {IVORY}; opacity: .82; font-weight: 500; font-size: {TAG}px; margin-top: {TAGGAP}px; letter-spacing: -.005em; }
.rule { width: {RULE}px; height: 2px; background: {BRASS}; margin: {RULEGAP}px 0 0; opacity: .9; }
"""

def css(w, h, radius, pad_x, sig, name, tag, gap, glow, tag_gap, rule, rule_gap):
    return (BANNER_CSS
            .replace("{W}", str(w)).replace("{H}", str(h)).replace("{R}", str(radius))
            .replace("{PADX}", str(pad_x)).replace("{SIG}", str(sig)).replace("{NAME}", str(name))
            .replace("{TAG}", str(tag)).replace("{GAP}", str(gap)).replace("{GLOW}", str(glow))
            .replace("{TAGGAP}", str(tag_gap)).replace("{RULE}", str(rule)).replace("{RULEGAP}", str(rule_gap))
            .replace("{CHARCOAL}", CHARCOAL).replace("{IVORY}", IVORY).replace("{BRASS}", BRASS))


def font_face():
    return ('@font-face { font-family: "Manrope"; src: url("manrope.woff2") format("woff2");'
            ' font-weight: 200 800; font-style: normal; }')


def page(style, body):
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{font_face()}{style}</style></head>
<body>{body}</body></html>"""


def words(name_html):
    return f"""<div class="words">
  <img class="sigil" src="sigil.png" alt="">
  <div>
    <div class="name">{name_html}</div>
    <div class="rule"></div>
    <div class="tag">{html.escape(TAGLINE)}</div>
  </div>
</div>"""


def banner_page():
    style = css(1200, 400, 28, 64, 150, 96, 27, 30, 40, 18, 150, 18)
    body = f"""<div class="plate"><div class="art"></div><div class="shade"></div>
{words('Raid <span>Night</span>')}<div class="rim"></div></div>"""
    return page(style, body)


def social_page():
    style = css(1280, 640, 0, 80, 170, 104, 28, 34, 44, 20, 170, 20)
    style = style.replace("border-radius: 0px;", "border-radius: 0;")
    body = f"""<div class="plate"><div class="art"></div><div class="shade"></div>
{words('Raid <span>Night</span>')}</div>"""
    return page(style, body)


def logo_page():
    style = ("body{width:256px;height:256px;background:transparent}"
             ".sigil{width:256px;height:256px;border-radius:50%;display:block;box-shadow:none}")
    return page(style, '<img class="sigil" src="sigil.png" alt="">')


JOB_RUNNER = r"""
const { chromium } = require(process.argv[2]);
const jobs = JSON.parse(process.argv[3]);
(async () => {
  let browser;
  try { browser = await chromium.launch(); }
  catch (e) { browser = await chromium.launch({ channel: 'chrome' }); }
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.dpr });
    const pg = await ctx.newPage();
    await pg.goto('file://' + j.html, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    const el = j.selector ? await pg.$(j.selector) : null;
    if (el) await el.screenshot({ path: j.out, omitBackground: true });
    else await pg.screenshot({ path: j.out, omitBackground: true });
    await ctx.close();
    console.log('wrote', j.out);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
"""


def main():
    if not PAINTING.exists() or not SIGIL.exists() or not FONT.exists():
        sys.exit("missing input: " + ", ".join(str(p) for p in (PAINTING, SIGIL, FONT) if not p.exists()))
    build = Path(tempfile.mkdtemp(prefix="readme-banner-"))
    shutil.copy(PAINTING, build / "painting.png")
    shutil.copy(SIGIL, build / "sigil.png")
    shutil.copy(FONT, build / "manrope.woff2")
    (build / "banner.html").write_text(banner_page(), encoding="utf-8")
    (build / "social.html").write_text(social_page(), encoding="utf-8")
    (build / "logo.html").write_text(logo_page(), encoding="utf-8")
    jobs = [
        {"html": str(build / "banner.html"), "w": 1200, "h": 400, "dpr": 2,
         "out": str(ASSETS / "readme-banner.png"), "selector": ".plate"},
        {"html": str(build / "social.html"), "w": 1280, "h": 640, "dpr": 1,
         "out": str(ASSETS / "social-preview.png"), "selector": ".plate"},
        {"html": str(build / "logo.html"), "w": 256, "h": 256, "dpr": 1,
         "out": str(ASSETS / "logo.png"), "selector": ".sigil"},
    ]
    runner = build / "runner.js"
    runner.write_text(JOB_RUNNER, encoding="utf-8")
    subprocess.run(["node", str(runner), PLAYWRIGHT_CORE, json.dumps(jobs)], check=True)
    shutil.rmtree(build)


if __name__ == "__main__":
    main()
