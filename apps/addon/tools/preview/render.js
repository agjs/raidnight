// Draws the addon's window from a dump of the mock client (tools/mock/dump.lua), without the game.
//
// It resolves anchors the way the client does (SetPoint, SetAllPoints, sizes, scroll children), orders what it
// draws by strata, frame level and draw layer, and lays text out with the glyph widths the dump carries, so the
// mock's GetStringWidth and this picture agree. It is a stand-in, not the client: see docs/addon/developing.md
// for what differs. No dependencies, nothing loaded from the network.
(function (root) {
  "use strict";

  const STRATA = ["WORLD", "BACKGROUND", "LOW", "MEDIUM", "HIGH", "DIALOG", "FULLSCREEN", "FULLSCREEN_DIALOG", "TOOLTIP"];
  const LAYERS = ["BACKGROUND", "BORDER", "ARTWORK", "OVERLAY", "HIGHLIGHT"];
  // The game's interface font is Friz Quadrata; these are the closest faces a desktop usually has.
  // and Manrope first, for a text the addon gave one of its own font files
  const FONT_FAMILY = '"Friz Quadrata TT", "Friz Quadrata", Optima, "Gill Sans", Candara, sans-serif';
  const ELLIPSIS = "...";

  // ---------- text ----------

  function makeMeasure(metrics) {
    const classWidth = (char) => {
      if (metrics.glyphs[char] !== undefined) return metrics.glyphs[char];
      if (/^[a-z]$/.test(char)) return metrics.lower;
      if (/^[A-Z]$/.test(char)) return metrics.upper;
      if (/^[0-9]$/.test(char)) return metrics.digit;
      return metrics.other;
    };
    return (text, size) => {
      let total = 0;
      for (const char of text) total += classWidth(char);
      return total * size * metrics.scale;
    };
  }

  // "|cffRRGGBBtext|r" and "|Hitem:1|h[Name]|h" become runs of plain text with a colour (or none).
  function parseRuns(text) {
    const runs = [];
    let color = null;
    let rest = String(text === undefined || text === null ? "" : text);
    const push = (piece) => {
      if (piece) runs.push({ text: piece, color });
    };
    while (rest.length > 0) {
      const bar = rest.indexOf("|");
      if (bar < 0) {
        push(rest);
        break;
      }
      push(rest.slice(0, bar));
      rest = rest.slice(bar);
      const hex = /^\|c[0-9a-fA-F]{2}([0-9a-fA-F]{6})/.exec(rest);
      const named = /^\|cn[^:]*:/.exec(rest);
      const link = /^\|H[^|]*\|h/.exec(rest);
      if (hex) {
        color = "#" + hex[1];
        rest = rest.slice(hex[0].length);
      } else if (named) {
        rest = rest.slice(named[0].length);
      } else if (link) {
        rest = rest.slice(link[0].length);
      } else if (rest.startsWith("|r")) {
        color = null;
        rest = rest.slice(2);
      } else if (rest.startsWith("|h")) {
        rest = rest.slice(2);
      } else {
        push("|");
        rest = rest.slice(rest.startsWith("||") ? 2 : 1);
      }
    }
    return runs;
  }

  function runsWidth(runs, size, measure) {
    return runs.reduce((sum, run) => sum + measure(run.text, size), 0);
  }

  // Cuts runs to at most `width`, ending in "..." as the client does for text that may not wrap.
  function truncate(runs, size, width, measure) {
    if (runsWidth(runs, size, measure) <= width + 0.01) return { runs, cut: false };
    const room = width - measure(ELLIPSIS, size);
    const out = [];
    let used = 0;
    for (const run of runs) {
      let kept = "";
      for (const char of run.text) {
        const wide = measure(char, size);
        if (used + wide > room) {
          if (kept) out.push({ text: kept, color: run.color });
          out.push({ text: ELLIPSIS, color: run.color });
          return { runs: out, cut: true };
        }
        kept += char;
        used += wide;
      }
      if (kept) out.push({ text: kept, color: run.color });
    }
    return { runs: out, cut: true };
  }

  // Breaks runs into lines at spaces; `breakAnywhere` is how an edit box wraps text that has no spaces.
  function wrap(runs, size, width, measure, breakAnywhere) {
    const lines = [[]];
    let used = 0;
    const words = [];
    for (const run of runs) {
      const pieces = breakAnywhere ? Array.from(run.text) : run.text.split(/( )/);
      for (const piece of pieces) if (piece !== "") words.push({ text: piece, color: run.color });
    }
    for (const word of words) {
      const wide = measure(word.text, size);
      if (word.text === "\n" || (used > 0 && used + wide > width + 0.01 && word.text !== " ")) {
        lines.push([]);
        used = 0;
      }
      if (word.text === "\n" || (word.text === " " && used === 0)) continue;
      lines[lines.length - 1].push(word);
      used += wide;
    }
    return lines;
  }

  function spacingOf(object) {
    return object.set.SetSpacing ? object.set.SetSpacing[0] : 0;
  }

  function textHeight(object, lines, size) {
    return lines * size + (lines - 1) * spacingOf(object);
  }

  // The lines of a font string as the client would show them.
  function layoutText(object, size, width, measure) {
    const runs = parseRuns(object.text);
    const wraps = !(object.set.SetWordWrap && object.set.SetWordWrap[0] === false);
    const maxLines = object.set.SetMaxLines ? object.set.SetMaxLines[0] : 0;
    if (width === null) return { lines: [runs], cut: false };
    if (!wraps) {
      const cut = truncate(runs, size, width, measure);
      return { lines: [cut.runs], cut: cut.cut };
    }
    let lines = wrap(runs, size, width, measure, false);
    let wasCut = false;
    if (maxLines > 0 && lines.length > maxLines) {
      const rest = [].concat(...lines.slice(maxLines - 1).map((line, index) => (index ? [{ text: " " }, ...line] : line)));
      const cut = truncate(rest, size, width, measure);
      lines = lines.slice(0, maxLines - 1).concat([cut.runs]);
      wasCut = true;
    }
    return { lines, cut: wasCut };
  }

  // ---------- where everything is ----------

  function across(point) {
    return point.includes("LEFT") ? 0 : point.includes("RIGHT") ? 1 : 0.5;
  }

  function down(point) {
    return point.includes("TOP") ? 0 : point.includes("BOTTOM") ? 1 : 0.5;
  }

  // The size two anchors on one axis give: from the near edge, the middle and the far edge, any two of them.
  function span(near, middle, far) {
    if (near !== undefined && far !== undefined) return far - near;
    if (near !== undefined && middle !== undefined) return (middle - near) * 2;
    if (middle !== undefined && far !== undefined) return (far - middle) * 2;
    return undefined;
  }

  function makeLayout(dump) {
    const byId = new Map(dump.objects.map((object) => [object.id, object]));
    const measure = makeMeasure(dump.metrics);
    const screen = { x: 0, y: 0, w: dump.screen[0], h: dump.screen[1] };
    const scrollOwner = new Map();
    for (const object of dump.objects) if (object.scrollChild) scrollOwner.set(object.scrollChild, object);
    const rects = new Map();
    const texts = new Map();
    const busy = new Set();

    // a text told its font by file and size (SetFont) has that size; else its font object's
    const fontOf = (object) => {
      const base = dump.metrics.fonts[object.font] || dump.metrics.defaultFont;
      return object.fontSize ? { size: object.fontSize, color: base.color } : base;
    };

    function constraints(object) {
      const found = {};
      for (const point of object.points) {
        const target = point.to ? rect(byId.get(point.to)) : object.parent ? rect(byId.get(object.parent)) : screen;
        const x = target.x + target.w * across(point.toPoint) + point.left;
        const y = target.y + target.h * down(point.toPoint) - point.top;
        found[["l", "cx", "r"][across(point.point) * 2]] = x;
        found[["t", "cy", "b"][down(point.point) * 2]] = y;
      }
      return found;
    }

    function textSize(object, found) {
      const size = fontOf(object).size;
      const spanW = span(found.l, found.cx, found.r);
      const width = object.width > 0 ? object.width : spanW !== undefined ? spanW : null;
      const laid = layoutText(object, size, width, measure);
      const natural = Math.max(0, ...laid.lines.map((line) => runsWidth(line, size, measure)));
      texts.set(object.id, { size, lines: laid.lines, cut: laid.cut });
      return { w: width === null ? natural : width, h: textHeight(object, laid.lines.length, size) };
    }

    function place(object) {
      const owner = scrollOwner.get(object.id);
      if (owner) {
        const frame = rect(owner);
        return { x: frame.x, y: frame.y - (owner.scroll || 0), w: object.width || 0, h: object.height || 0 };
      }
      if (object.points.length === 0) {
        return object.parent ? { x: 0, y: 0, w: object.width || 0, h: object.height || 0, unplaced: true } : { ...screen };
      }
      const found = constraints(object);
      const text = object.kind === "FontString" ? textSize(object, found) : null;
      // Two anchors on one axis fix the size on it, as in the client: also an edge and the middle, which is how
      // a text anchored by TOPLEFT and RIGHT ends up with a height that has nothing to do with its font.
      const spanW = span(found.l, found.cx, found.r);
      const spanH = span(found.t, found.cy, found.b);
      const w = object.width > 0 ? object.width : spanW !== undefined ? spanW : text ? text.w : 0;
      const h = object.height > 0 ? object.height : spanH !== undefined ? spanH : text ? text.h : 0;
      const x = found.l !== undefined ? found.l : found.r !== undefined ? found.r - w : (found.cx || 0) - w / 2;
      const y = found.t !== undefined ? found.t : found.b !== undefined ? found.b - h : (found.cy || 0) - h / 2;
      return { x, y, w, h, squeezed: text !== null && spanH !== undefined && !(object.height > 0) };
    }

    function rect(object) {
      if (rects.has(object.id)) return rects.get(object.id);
      if (busy.has(object.id)) return { x: 0, y: 0, w: 0, h: 0 };
      busy.add(object.id);
      const placed = place(object);
      busy.delete(object.id);
      rects.set(object.id, placed);
      return placed;
    }

    return { byId, rect, texts, measure, fontOf, screen };
  }

  // ---------- what is drawn, and in which order ----------

  function inherited(layout, object, read, fallback) {
    for (let at = object; at; at = layout.byId.get(at.parent)) {
      const value = read(at);
      if (value !== undefined) return { value, depth: at };
    }
    return { value: fallback };
  }

  function frameLevel(layout, object) {
    let steps = 0;
    for (let at = object; at; at = layout.byId.get(at.parent)) {
      if (at.set.SetFrameLevel) return at.set.SetFrameLevel[0] + steps;
      steps += 1;
    }
    return steps;
  }

  function isVisible(layout, object) {
    for (let at = object; at; at = layout.byId.get(at.parent)) if (!at.shown) return false;
    return true;
  }

  function alphaOf(layout, object) {
    let alpha = 1;
    for (let at = object; at; at = layout.byId.get(at.parent)) if (at.set.SetAlpha) alpha *= at.set.SetAlpha[0];
    return alpha;
  }

  // The frames that cut off what lies outside them: scroll frames, and frames told to clip their children.
  function clipRects(layout, object) {
    const clips = [];
    for (let at = layout.byId.get(object.parent); at; at = layout.byId.get(at.parent)) {
      const clipsChildren = at.set.SetClipsChildren && at.set.SetClipsChildren[0];
      if (at.kind === "ScrollFrame" || clipsChildren) clips.push(layout.rect(at));
    }
    return clips;
  }

  function isRegion(object) {
    return object.kind === "Texture" || object.kind === "FontString" || object.kind === "EditBox";
  }

  function paintOrder(layout, dump) {
    const items = [];
    for (const object of dump.objects) {
      if (!isRegion(object) || !isVisible(layout, object)) continue;
      const owner = object.kind === "EditBox" ? object : layout.byId.get(object.parent);
      if (!owner) continue;
      const strata = inherited(layout, owner, (at) => at.set.SetFrameStrata && at.set.SetFrameStrata[0], "MEDIUM").value;
      const layer = object.set.SetDrawLayer ? object.set.SetDrawLayer[0] : object.layer || "ARTWORK";
      items.push({
        object,
        key: [STRATA.indexOf(strata), frameLevel(layout, owner), LAYERS.indexOf(layer), object.sublevel || 0, object.id],
      });
    }
    const compare = (one, other) => {
      for (let index = 0; index < one.key.length; index += 1) {
        if (one.key[index] !== other.key[index]) return one.key[index] - other.key[index];
      }
      return 0;
    };
    return items.sort(compare).map((item) => item.object);
  }

  // ---------- drawing ----------

  function rgba(color, alpha) {
    const part = (value) => Math.round(Math.max(0, Math.min(1, value)) * 255);
    const opacity = (color[3] === undefined || color[3] === null ? 1 : color[3]) * alpha;
    return `rgba(${part(color[0])},${part(color[1])},${part(color[2])},${opacity})`;
  }

  function withClips(ctx, clips, draw) {
    ctx.save();
    for (const clip of clips) {
      ctx.beginPath();
      ctx.rect(clip.x, clip.y, clip.w, clip.h);
      ctx.clip();
    }
    draw();
    ctx.restore();
  }

  // An item's icon cannot be read outside the game: a square in the item's colour with its first letter.
  function drawIcon(ctx, layout, object, box, alpha) {
    const parent = layout.byId.get(object.parent);
    const link = (parent && parent.fields.link) || "";
    const color = /\|c[0-9a-fA-F]{2}([0-9a-fA-F]{6})/.exec(link);
    const letter = /\[(.)/.exec(link);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#16130f";
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = color ? "#" + color[1] : "#8a8478";
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalAlpha = alpha;
    ctx.font = `${Math.round(box.h * 0.6)}px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter ? letter[1] : "?", box.x + box.w / 2, box.y + box.h / 2 + 1);
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  }

  // The addon's own pictures (Media/Textures/<name>.tga), read from tools/preview/media/<name>.png.
  const pictures = new Map();

  function pictureName(object) {
    const path = object.set.SetTexture && object.set.SetTexture[0];
    const found = typeof path === "string" && /Media[\\/]Textures[\\/]([\w-]+)\.tga$/i.exec(path);
    return found ? found[1] : null;
  }

  // Loads every picture a dump names. Resolves when all are there; one that is missing is left out.
  function load(dump, base) {
    const names = new Set(dump.objects.map(pictureName).filter(Boolean));
    const loading = [...names].filter((name) => !pictures.has(name)).map(
      (name) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(pictures.set(name, image));
          image.onerror = () => resolve(null);
          image.src = `${base}/${name}.png`;
        }),
    );
    return Promise.all(loading);
  }

  // A picture in the colour the addon gave it (SetVertexColor multiplies a white picture).
  function tinted(image, color) {
    const sheet = document.createElement("canvas");
    sheet.width = image.width;
    sheet.height = image.height;
    const pen = sheet.getContext("2d");
    pen.drawImage(image, 0, 0);
    if (color) {
      pen.globalCompositeOperation = "multiply";
      pen.fillStyle = rgba([color[0], color[1], color[2]], 1);
      pen.fillRect(0, 0, sheet.width, sheet.height);
      pen.globalCompositeOperation = "destination-in";
      pen.drawImage(image, 0, 0);
    }
    return sheet;
  }

  function drawPicture(ctx, object, box, alpha, image) {
    const color = object.set.SetVertexColor;
    const sheet = tinted(image, color);
    ctx.save();
    ctx.globalAlpha = alpha * (color && color[3] !== undefined && color[3] !== null ? color[3] : 1);
    if (object.set.SetHorizTile && object.set.SetHorizTile[0]) {
      ctx.translate(box.x, box.y);
      ctx.fillStyle = ctx.createPattern(sheet, "repeat");
      ctx.fillRect(0, 0, box.w, box.h);
    } else {
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sheet, box.x, box.y, box.w, box.h);
    }
    ctx.restore();
  }

  function drawTexture(ctx, layout, object, alpha) {
    const box = layout.rect(object);
    const name = pictureName(object);
    const gradient = object.set.SetGradient;
    if (name) {
      if (pictures.has(name)) drawPicture(ctx, object, box, alpha, pictures.get(name));
    } else if (object.set.SetTexture && object.set.SetTexture[0]) {
      drawIcon(ctx, layout, object, box, alpha);
    } else if (gradient && gradient[1] && gradient[2]) {
      // SetGradient("VERTICAL", the colour at the bottom, the colour at the top)
      const fill = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
      fill.addColorStop(0, rgba(gradient[2], alpha));
      fill.addColorStop(1, rgba(gradient[1], alpha));
      ctx.fillStyle = fill;
      ctx.fillRect(box.x, box.y, box.w, box.h);
    } else if (object.set.SetColorTexture) {
      ctx.fillStyle = rgba(object.set.SetColorTexture, alpha);
      ctx.fillRect(box.x, box.y, box.w, box.h);
    }
  }

  function drawLine(ctx, layout, runs, size, x, y, baseColor, alpha, shadow, weight) {
    ctx.font = `${weight || 400} ${size}px ${FONT_FAMILY}`;
    ctx.textBaseline = "alphabetic";
    let at = x;
    for (const run of runs) {
      const target = layout.measure(run.text, size);
      const natural = ctx.measureText(run.text).width || 1;
      const passes = [{ dx: 0, dy: 0, style: run.color || baseColor }];
      if (shadow !== false) passes.unshift({ dx: 1, dy: 1, style: `rgba(0,0,0,${0.85 * alpha})` });
      for (const pass of passes) {
        ctx.save();
        ctx.globalAlpha = pass.dx ? 1 : alpha;
        ctx.translate(at + pass.dx, y + size * 0.82 + pass.dy);
        ctx.scale(target / natural, 1);
        ctx.fillStyle = pass.style;
        ctx.fillText(run.text, 0, 0);
        ctx.restore();
      }
      at += target;
    }
  }

  function drawText(ctx, layout, object, alpha) {
    const box = layout.rect(object);
    const text = layout.texts.get(object.id);
    if (!text) return;
    const font = layout.fontOf(object);
    const set = object.set.SetTextColor || object.set.SetVertexColor;
    const baseColor = rgba(set || font.color, 1);
    const justifyH = object.set.SetJustifyH ? object.set.SetJustifyH[0] : "CENTER";
    const justifyV = object.set.SetJustifyV ? object.set.SetJustifyV[0] : "MIDDLE";
    // a text whose anchors leave it less height than a line needs shows nothing, as in the client
    if (box.squeezed && box.h + 0.5 < text.size) return;
    const height = textHeight(object, text.lines.length, text.size);
    const top = box.y + (justifyV === "TOP" ? 0 : justifyV === "BOTTOM" ? box.h - height : (box.h - height) / 2);
    text.lines.forEach((line, index) => {
      const wide = runsWidth(line, text.size, layout.measure);
      const left = box.x + (justifyH === "LEFT" ? 0 : justifyH === "RIGHT" ? box.w - wide : (box.w - wide) / 2);
      const shadow = !(object.set.SetShadowOffset && object.set.SetShadowOffset[0] === 0);
      const file = object.set.SetFont ? String(object.set.SetFont[0]) : "";
      const weight = /ExtraBold/.test(file) ? 800 : /Bold/.test(file) ? 700 : /Medium/.test(file) ? 500 : 400;
      drawLine(ctx, layout, line, text.size, left, top + index * (text.size + spacingOf(object)), baseColor, alpha, shadow, weight);
    });
  }

  // An edit box shows its own text: wrapped anywhere when multi-line, with the cursor when it has the focus.
  function drawEditBox(ctx, layout, object, alpha) {
    const box = layout.rect(object);
    const font = layout.fontOf(object);
    const insets = object.set.SetTextInsets || [0, 0, 0, 0];
    const width = box.w - insets[0] - insets[1];
    const selected = object.set.HighlightText !== undefined;
    const lines = wrap(parseRuns(object.text), font.size, width, layout.measure, true);
    const color = rgba(object.set.SetTextColor || font.color, 1);
    lines.forEach((line, index) => {
      const y = box.y + insets[2] + index * (font.size + 2);
      if (selected && line.length) {
        ctx.fillStyle = `rgba(255,255,255,${0.18 * alpha})`;
        ctx.fillRect(box.x + insets[0], y, runsWidth(line, font.size, layout.measure), font.size + 2);
      }
      drawLine(ctx, layout, line, font.size, box.x + insets[0], y, color, alpha);
    });
    if (object.focus) {
      const last = lines[lines.length - 1];
      const x = box.x + insets[0] + runsWidth(last, font.size, layout.measure) + 1;
      ctx.fillStyle = color;
      ctx.fillRect(x, box.y + insets[2] + (lines.length - 1) * (font.size + 2), 1, font.size + 1);
    }
  }

  // Draws the dump on a canvas. options: scale (pixels per interface unit), crop ("root" or "screen"), margin
  // (interface units around the root), background (a CSS colour, or nothing for a clear canvas).
  // Returns what it drew, for checks: the root's box, and every text with its box and whether it was cut short.
  function draw(canvas, dump, options) {
    const settings = Object.assign({ scale: 1, crop: "root", margin: 12, background: null }, options);
    const layout = makeLayout(dump);
    const rootObject = dump.objects.find((object) => object.name === dump.root);
    const rootBox = rootObject ? layout.rect(rootObject) : layout.screen;
    const view =
      settings.crop === "screen"
        ? layout.screen
        : { x: rootBox.x - settings.margin, y: rootBox.y - settings.margin, w: rootBox.w + settings.margin * 2, h: rootBox.h + settings.margin * 2 };
    canvas.width = Math.ceil(view.w * settings.scale);
    canvas.height = Math.ceil(view.h * settings.scale);
    const ctx = canvas.getContext("2d");
    if (settings.background) {
      ctx.fillStyle = settings.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.scale(settings.scale, settings.scale);
    ctx.translate(-view.x, -view.y);
    const report = { root: rootBox, view, texts: [] };
    for (const object of paintOrder(layout, dump)) {
      const alpha = alphaOf(layout, object);
      if (layout.rect(object).unplaced) continue;
      withClips(ctx, clipRects(layout, object), () => {
        if (object.kind === "Texture") drawTexture(ctx, layout, object, alpha);
        else if (object.kind === "EditBox") drawEditBox(ctx, layout, object, alpha);
        else drawText(ctx, layout, object, alpha);
      });
      if (object.kind === "FontString" && layout.texts.has(object.id)) {
        const box = layout.rect(object);
        const lost = Boolean(box.squeezed && box.h + 0.5 < layout.texts.get(object.id).size);
        report.texts.push({ id: object.id, text: object.text, box, cut: layout.texts.get(object.id).cut, lost });
      }
    }
    return report;
  }

  root.RaidNightPreview = { draw, load, parseRuns };
})(typeof window === "undefined" ? globalThis : window);
