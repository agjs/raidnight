#!/usr/bin/env node
// Turns dumps of the addon's window into PNG pictures with headless Chrome.
//
//   node tools/preview/shoot.js <folder of dumps> <folder for pictures> [options]
//
//   --scale 2              pixels per interface unit of a picture of the window alone
//   --background "#3a342c" what is behind the window in that picture; "none" leaves it clear
//   --backdrop shot.png    also draw each window over this picture (a screenshot of the game), as <name>-ingame.png
//   --at 560,395           where the window's top left corner goes on the backdrop, in the backdrop's pixels
//   --backdrop-scale 1.2   pixels per interface unit on the backdrop
//   --clip 300,250,1700,900  the part of the backdrop to keep
//
// Needs playwright-core and Chrome. When playwright-core is not installed here, point PLAYWRIGHT_CORE at its folder.
// It prints the texts the renderer had to cut short, the ones that leave the window and the ones whose anchors
// leave them no room to show, and exits with 1 when there is any of the last two.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

function options(argv) {
  const found = { scale: 2, background: "#3a342c", backdropScale: 1.2, at: [0, 0], clip: null, backdrop: null };
  const rest = [];
  for (let index = 0; index < argv.length; index += 1) {
    const word = argv[index];
    const numbers = () => argv[(index += 1)].split(",").map(Number);
    if (word === "--scale") found.scale = Number(argv[(index += 1)]);
    else if (word === "--background") found.background = argv[(index += 1)];
    else if (word === "--backdrop") found.backdrop = path.resolve(argv[(index += 1)]);
    else if (word === "--backdrop-scale") found.backdropScale = Number(argv[(index += 1)]);
    else if (word === "--at") found.at = numbers();
    else if (word === "--clip") found.clip = numbers();
    else rest.push(word);
  }
  if (rest.length !== 2) {
    throw new Error("usage: shoot.js <folder of dumps> <folder for pictures> [options]");
  }
  return Object.assign(found, { dumps: path.resolve(rest[0]), out: path.resolve(rest[1]) });
}

// The texts that do not fit: cut short with "...", or reaching outside the window.
function problems(report) {
  const root = report.root;
  const outside = (box) => box.x < root.x - 0.5 || box.y < root.y - 0.5 || box.x + box.w > root.x + root.w + 0.5;
  return {
    cut: report.texts.filter((text) => text.cut).map((text) => text.text),
    outside: report.texts.filter((text) => text.text && outside(text.box)).map((text) => text.text),
    lost: report.texts.filter((text) => text.text && text.lost).map((text) => text.text),
  };
}

async function shootAlone(page, dump, file, settings) {
  const report = await page.evaluate(
    ([data, scale, background]) => {
      document.getElementById("help").hidden = true;
      document.body.style.background = background || "transparent";
      // room for the frame's rings and the emblem, which reach outside the window
      return window.show(data, { scale, background, margin: background ? 30 : 0 });
    },
    [dump, settings.scale, settings.background === "none" ? null : settings.background],
  );
  await page.locator("#window").screenshot({ path: file, omitBackground: settings.background === "none" });
  return report;
}

async function shootOnBackdrop(page, dump, file, settings) {
  await page.evaluate(
    async ([data, scale, at, backdrop]) => {
      const image = document.getElementById("backdrop");
      const stage = document.getElementById("stage");
      const canvas = document.getElementById("window");
      document.getElementById("help").hidden = true;
      image.hidden = false;
      if (image.src !== backdrop) {
        image.src = backdrop;
        await image.decode();
      }
      stage.className = "over";
      await window.show(data, { scale, margin: 0 });
      canvas.style.left = `${at[0]}px`;
      canvas.style.top = `${at[1]}px`;
    },
    [dump, settings.backdropScale, settings.at, pathToFileURL(settings.backdrop).href],
  );
  const clip = settings.clip && { x: settings.clip[0], y: settings.clip[1], width: settings.clip[2], height: settings.clip[3] };
  await page.screenshot({ path: file, clip: clip || undefined, fullPage: !clip });
}

async function main() {
  const settings = options(process.argv.slice(2));
  const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 2600, height: 1500 } });
  const viewer = pathToFileURL(path.join(__dirname, "render.html")).href;
  fs.mkdirSync(settings.out, { recursive: true });
  let failed = false;
  try {
    const names = fs.readdirSync(settings.dumps).filter((name) => name.endsWith(".json"));
    for (const name of names.sort()) {
      const dump = JSON.parse(fs.readFileSync(path.join(settings.dumps, name), "utf8"));
      const base = path.join(settings.out, name.replace(/\.json$/, ""));
      await page.goto(viewer);
      const found = problems(await shootAlone(page, dump, `${base}.png`, settings));
      if (settings.backdrop) {
        await page.goto(viewer);
        await shootOnBackdrop(page, dump, `${base}-ingame.png`, settings);
      }
      for (const text of found.cut) console.log(`${name}: cut short: ${text}`);
      for (const text of found.outside) console.log(`${name}: OUTSIDE THE WINDOW: ${text}`);
      for (const text of found.lost) console.log(`${name}: NO ROOM TO SHOW: ${text}`);
      failed = failed || found.outside.length > 0 || found.lost.length > 0;
    }
  } finally {
    await browser.close();
  }
  process.exitCode = failed ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
