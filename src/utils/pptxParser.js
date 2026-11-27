import JSZip from "jszip";

const EMU_PER_PT = 12700;
const PT_TO_PX = 96 / 72; // 1.3333px per pt at 100% scale

const DEFAULT_THEME_COLORS = {
  dk1: "#000000",
  lt1: "#FFFFFF",
  dk2: "#1F497D",
  lt2: "#EEECE1",
  tx1: "#000000",
  bg1: "#FFFFFF", 
  tx2: "#1F497D",
  bg2: "#EEECE1",
  accent1: "#4F81BD",
  accent2: "#C0504D",
  accent3: "#9BBB59",
  accent4: "#8064A2",
  accent5: "#4BACC6",
  accent6: "#F79646",
  hlink: "#0000FF",
  folHlink: "#800080",
};

const MIME_BY_EXT = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
};

function directChildren(node, localName) {
  if (!node) return [];
  return Array.from(node.childNodes).filter(
    (child) => child.nodeType === 1 && (child.localName === localName || child.nodeName.endsWith(`:${localName}`))
  );
}

function firstChild(node, localName) {
  return directChildren(node, localName)[0] || null;
}

function resolveZipPath(baseFile, target) {
  if (!target) return "";
  if (target.startsWith("/")) return target.slice(1);
  const parts = baseFile.split("/").slice(0, -1);
  for (const segment of target.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") parts.pop();
    else parts.push(segment);
  }
  return parts.join("/");
}

function getRelsPath(xmlPath) {
  const idx = xmlPath.lastIndexOf("/");
  const dir = idx >= 0 ? xmlPath.slice(0, idx + 1) : "";
  const file = idx >= 0 ? xmlPath.slice(idx + 1) : xmlPath;
  return `${dir}_rels/${file}.rels`;
}

async function parseRels(zip, xmlPath) {
  const relsPath = getRelsPath(xmlPath);
  const relsFile = zip.file(relsPath);
  if (!relsFile) return {};

  const xml = await relsFile.async("string");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const map = {};
  for (const rel of Array.from(doc.getElementsByTagName("Relationship"))) {
    const id = rel.getAttribute("Id");
    const target = rel.getAttribute("Target");
    const type = rel.getAttribute("Type") || "";
    if (id && target) {
      map[id] = {
        target: resolveZipPath(xmlPath, target),
        type,
      };
    }
  }
  return map;
}

function parseThemeColors(xml) {
  const colors = { ...DEFAULT_THEME_COLORS };
  if (!xml) return colors;

  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const clrScheme = doc.getElementsByTagName("a:clrScheme")[0];
  if (!clrScheme) return colors;

  for (const child of Array.from(clrScheme.childNodes)) {
    if (child.nodeType !== 1) continue;
    const name = child.localName;
    const srgb = child.getElementsByTagName("a:srgbClr")[0];
    const sys = child.getElementsByTagName("a:sysClr")[0];
    if (srgb?.getAttribute("val")) {
      colors[name] = `#${srgb.getAttribute("val")}`;
    } else if (sys?.getAttribute("lastClr")) {
      colors[name] = `#${sys.getAttribute("lastClr")}`;
    }
  }

  colors.tx1 = colors.dk1;
  colors.bg1 = colors.lt1;
  colors.tx2 = colors.dk2;
  colors.bg2 = colors.lt2;
  return colors;
}

function applyColorModifiers(hex, colorNode) {
  if (!hex || !colorNode) return hex;
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  let alpha = 1;

  const lumMod = firstChild(colorNode, "lumMod")?.getAttribute("val");
  const lumOff = firstChild(colorNode, "lumOff")?.getAttribute("val");
  const tint = firstChild(colorNode, "tint")?.getAttribute("val");
  const shade = firstChild(colorNode, "shade")?.getAttribute("val");
  const alphaNode = firstChild(colorNode, "alpha")?.getAttribute("val");

  if (lumMod || lumOff) {
    const mod = lumMod ? Number(lumMod) / 100000 : 1;
    const off = lumOff ? Number(lumOff) / 100000 : 0;
    r = Math.min(255, Math.max(0, Math.round(r * mod + 255 * off)));
    g = Math.min(255, Math.max(0, Math.round(g * mod + 255 * off)));
    b = Math.min(255, Math.max(0, Math.round(b * mod + 255 * off)));
  }

  if (tint) {
    const t = Number(tint) / 100000;
    r = Math.round(r * t + 255 * (1 - t));
    g = Math.round(g * t + 255 * (1 - t));
    b = Math.round(b * t + 255 * (1 - t));
  }

  if (shade) {
    const s = Number(shade) / 100000;
    r = Math.round(r * s);
    g = Math.round(g * s);
    b = Math.round(b * s);
  }

  if (alphaNode) {
    alpha = Math.min(1, Math.max(0, Number(alphaNode) / 100000));
  }

  if (alpha < 1) {
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
  }
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function resolveColorNode(colorNode, themeColors) {
  if (!colorNode) return null;
  const srgb = firstChild(colorNode, "srgbClr");
  if (srgb?.getAttribute("val")) {
    return applyColorModifiers(`#${srgb.getAttribute("val")}`, srgb);
  }
  const scheme = firstChild(colorNode, "schemeClr");
  if (scheme?.getAttribute("val")) {
    const key = scheme.getAttribute("val");
    const base = themeColors[key] || "#1E293B";
    return applyColorModifiers(base, scheme);
  }
  const prst = firstChild(colorNode, "prstClr");
  if (prst?.getAttribute("val")) {
    return prst.getAttribute("val");
  }
  return null;
}

async function getMediaDataUrl(zip, mediaPath) {
  if (!mediaPath) return null;
  const file = zip.file(mediaPath);
  if (!file) return null;
  const ext = mediaPath.split(".").pop()?.toLowerCase() || "png";
  const mime = MIME_BY_EXT[ext] || "image/png";
  const base64 = await file.async("base64");
  return `data:${mime};base64,${base64}`;
}

async function parseFillStyle(containerNode, themeColors, zip, rels) {
  if (!containerNode) return null;
  if (firstChild(containerNode, "noFill")) {
    return { background: "transparent" };
  }

  const solid = firstChild(containerNode, "solidFill");
  if (solid) {
    const color = resolveColorNode(solid, themeColors);
    if (color) return { background: color };
  }

  const grad = firstChild(containerNode, "gradFill");
  if (grad) {
    const gsLst = firstChild(grad, "gsLst");
    const stops = directChildren(gsLst, "gs")
      .map((gs) => {
        const pos = Math.round((Number(gs.getAttribute("pos") || 0) / 100000) * 100);
        const color = resolveColorNode(gs, themeColors) || "#FFFFFF";
        return { pos, color };
      })
      .sort((a, b) => a.pos - b.pos);

    if (stops.length > 0) {
      const lin = firstChild(grad, "lin");
      const ang = lin?.getAttribute("ang") ? Number(lin.getAttribute("ang")) / 60000 : 90;
      const cssAngle = (ang + 90) % 360;
      const stopStr = stops.map((s) => `${s.color} ${s.pos}%`).join(", ");
      return { background: `linear-gradient(${cssAngle}deg, ${stopStr})` };
    }
  }

  const blipFill = firstChild(containerNode, "blipFill");
  if (blipFill && zip && rels) {
    const blip = firstChild(blipFill, "blip");
    const embedId = blip?.getAttribute("r:embed");
    if (embedId && rels[embedId]) {
      const dataUrl = await getMediaDataUrl(zip, rels[embedId].target);
      if (dataUrl) {
        return {
          backgroundImage: `url(${dataUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        };
      }
    }
  }

  return null;
}

function parseTransform(spPr) {
  const xfrm = firstChild(spPr, "xfrm");
  if (!xfrm) return null;
  const off = firstChild(xfrm, "off");
  const ext = firstChild(xfrm, "ext");
  if (!off || !ext) return null;

  const x = (Number(off.getAttribute("x") || 0) / EMU_PER_PT) * PT_TO_PX;
  const y = (Number(off.getAttribute("y") || 0) / EMU_PER_PT) * PT_TO_PX;
  const w = (Number(ext.getAttribute("cx") || 0) / EMU_PER_PT) * PT_TO_PX;
  const h = (Number(ext.getAttribute("cy") || 0) / EMU_PER_PT) * PT_TO_PX;
  const rot = xfrm.getAttribute("rot") ? Number(xfrm.getAttribute("rot")) / 60000 : 0;

  return { x, y, w, h, rot };
}

function extractPlaceholders(doc) {
  const map = {};
  if (!doc) return map;
  const spTree = doc.getElementsByTagName("p:spTree")[0];
  if (!spTree) return map;

  for (const sp of directChildren(spTree, "sp")) {
    const nvSpPr = firstChild(sp, "nvSpPr");
    const nvPr = firstChild(nvSpPr, "nvPr");
    const ph = firstChild(nvPr, "ph");
    if (!ph) continue;

    const phType = ph.getAttribute("type") || "body";
    const phIdx = ph.getAttribute("idx") || "";
    const spPr = firstChild(sp, "spPr");
    const xfrm = parseTransform(spPr);
    const key = phIdx ? `${phType}:${phIdx}` : phType;
    map[key] = { xfrm, phType };
    if (!map[phType]) {
      map[phType] = { xfrm, phType };
    }
  }
  return map;
}

function defaultFontSizeForPlaceholder(phType) {
  switch (phType) {
    case "ctrTitle":
      return 44;
    case "title":
      return 32;
    case "subTitle":
      return 22;
    case "ftr":
    case "sldNum":
    case "dt":
      return 11;
    default:
      return 18;
  }
}

function parseParagraphs(txBody, themeColors, phType = "body") {
  if (!txBody) return [];
  const defaultSz = defaultFontSizeForPlaceholder(phType);
  const paragraphs = [];

  for (const p of directChildren(txBody, "p")) {
    const pPr = firstChild(p, "pPr");
    const algnAttr = pPr?.getAttribute("algn");
    const align =
      algnAttr === "ctr"
        ? "center"
        : algnAttr === "r"
          ? "right"
          : algnAttr === "just"
            ? "justify"
            : phType === "ctrTitle" || phType === "subTitle"
              ? "center"
              : "left";

    const hasBuNone = Boolean(firstChild(pPr, "buNone"));
    const buChar = firstChild(pPr, "buChar")?.getAttribute("char");
    const buAutoNum = Boolean(firstChild(pPr, "buAutoNum"));
    const lvl = Number(pPr?.getAttribute("lvl") || 0);

    const defRPr = firstChild(pPr, "defRPr");
    const pDefSz = defRPr?.getAttribute("sz") ? Number(defRPr.getAttribute("sz")) / 100 : defaultSz;

    const runs = [];
    for (const child of Array.from(p.childNodes)) {
      if (child.nodeType !== 1) continue;
      if (child.localName === "r" || child.localName === "fld") {
        const rPr = firstChild(child, "rPr");
        const tNode = firstChild(child, "t");
        const text = tNode?.textContent ?? "";
        if (!text) continue;

        const sz = rPr?.getAttribute("sz") ? Number(rPr.getAttribute("sz")) / 100 : pDefSz;
        const bold = rPr?.getAttribute("b") === "1" || phType === "title" || phType === "ctrTitle";
        const italic = rPr?.getAttribute("i") === "1";
        const underline = rPr?.getAttribute("u") && rPr.getAttribute("u") !== "none";
        const color =
          resolveColorNode(firstChild(rPr, "solidFill"), themeColors) ||
          resolveColorNode(firstChild(defRPr, "solidFill"), themeColors) ||
          "#1E293B";

        runs.push({
          text,
          fontSizePx: Math.round(sz * PT_TO_PX * 10) / 10,
          bold,
          italic,
          underline: Boolean(underline),
          color,
        });
      } else if (child.localName === "br") {
        runs.push({ text: "\n", fontSizePx: Math.round(pDefSz * PT_TO_PX), color: "#1E293B" });
      }
    }

    if (runs.length > 0) {
      const isList = !hasBuNone && (Boolean(buChar) || buAutoNum || (phType === "body" && lvl > 0));
      paragraphs.push({
        align,
        lvl,
        bullet: isList ? buChar || "•" : null,
        runs,
      });
    }
  }

  return paragraphs;
}

async function parseShapeNode(sp, themeColors, zip, rels, layoutPhMap, masterPhMap) {
  const nvSpPr = firstChild(sp, "nvSpPr");
  const nvPr = firstChild(nvSpPr, "nvPr");
  const ph = firstChild(nvPr, "ph");
  const phType = ph?.getAttribute("type") || (ph ? "body" : null);
  const phIdx = ph?.getAttribute("idx") || "";
  const phKey = phIdx ? `${phType}:${phIdx}` : phType;

  const spPr = firstChild(sp, "spPr");
  const xfrm =
    parseTransform(spPr) ||
    layoutPhMap[phKey]?.xfrm ||
    layoutPhMap[phType]?.xfrm ||
    masterPhMap[phKey]?.xfrm ||
    masterPhMap[phType]?.xfrm;

  if (!xfrm || xfrm.w <= 0 || xfrm.h <= 0) return null;

  const fill = await parseFillStyle(spPr, themeColors, zip, rels);
  const ln = firstChild(spPr, "ln");
  let border = null;
  if (ln && !firstChild(ln, "noFill")) {
    const lnFill = await parseFillStyle(ln, themeColors, zip, rels);
    const widthPx = ln.getAttribute("w")
      ? Math.max(1, Math.round((Number(ln.getAttribute("w")) / EMU_PER_PT) * PT_TO_PX))
      : 1;
    if (lnFill?.background && lnFill.background !== "transparent") {
      border = `${widthPx}px solid ${lnFill.background}`;
    }
  }

  const prstGeom = firstChild(spPr, "prstGeom")?.getAttribute("prst") || "rect";
  const txBody = firstChild(sp, "txBody");
  const bodyPr = firstChild(txBody, "bodyPr");
  const anchorAttr = bodyPr?.getAttribute("anchor");
  const verticalAlign =
    anchorAttr === "ctr" ? "center" : anchorAttr === "b" ? "flex-end" : "flex-start";

  const paragraphs = parseParagraphs(txBody, themeColors, phType || "body");
  if (paragraphs.length === 0 && !fill && !border) return null;

  return {
    kind: "shape",
    ...xfrm,
    prstGeom,
    fill,
    border,
    verticalAlign,
    paragraphs,
  };
}

async function parsePictureNode(pic, zip, rels) {
  const spPr = firstChild(pic, "spPr");
  const xfrm = parseTransform(spPr);
  if (!xfrm || xfrm.w <= 0 || xfrm.h <= 0) return null;

  const blipFill = firstChild(pic, "blipFill");
  const blip = firstChild(blipFill, "blip");
  const embedId = blip?.getAttribute("r:embed");
  if (!embedId || !rels[embedId]) return null;

  const src = await getMediaDataUrl(zip, rels[embedId].target);
  if (!src) return null;

  return {
    kind: "image",
    ...xfrm,
    src,
  };
}

async function parseTableNode(graphicFrame, themeColors) {
  const xfrm = parseTransform(graphicFrame);
  if (!xfrm || xfrm.w <= 0 || xfrm.h <= 0) return null;

  const tbl = graphicFrame.getElementsByTagName("a:tbl")[0];
  if (!tbl) return null;

  const rows = [];
  for (const tr of directChildren(tbl, "tr")) {
    const cells = [];
    for (const tc of directChildren(tr, "tc")) {
      const tcPr = firstChild(tc, "tcPr");
      const fill = await parseFillStyle(tcPr, themeColors);
      const txBody = firstChild(tc, "txBody");
      const paragraphs = parseParagraphs(txBody, themeColors, "body");
      cells.push({ fill, paragraphs });
    }
    rows.push(cells);
  }

  return {
    kind: "table",
    ...xfrm,
    rows,
  };
}

async function parseSpTree(spTree, themeColors, zip, rels, layoutPhMap, masterPhMap) {
  if (!spTree) return [];
  const elements = [];

  for (const child of Array.from(spTree.childNodes)) {
    if (child.nodeType !== 1) continue;
    const tag = child.localName;

    if (tag === "sp") {
      const el = await parseShapeNode(child, themeColors, zip, rels, layoutPhMap, masterPhMap);
      if (el) elements.push(el);
    } else if (tag === "pic") {
      const el = await parsePictureNode(child, zip, rels);
      if (el) elements.push(el);
    } else if (tag === "graphicFrame") {
      const el = await parseTableNode(child, themeColors);
      if (el) elements.push(el);
    } else if (tag === "grpSp") {
      const grpSpPr = firstChild(child, "grpSpPr");
      const xfrm = firstChild(grpSpPr, "xfrm");
      const off = firstChild(xfrm, "off");
      const ext = firstChild(xfrm, "ext");
      const chOff = firstChild(xfrm, "chOff");
      const chExt = firstChild(xfrm, "chExt");

      const children = await parseSpTree(child, themeColors, zip, rels, layoutPhMap, masterPhMap);
      if (off && ext && chOff && chExt) {
        const gx = (Number(off.getAttribute("x") || 0) / EMU_PER_PT) * PT_TO_PX;
        const gy = (Number(off.getAttribute("y") || 0) / EMU_PER_PT) * PT_TO_PX;
        const gw = (Number(ext.getAttribute("cx") || 1) / EMU_PER_PT) * PT_TO_PX;
        const gh = (Number(ext.getAttribute("cy") || 1) / EMU_PER_PT) * PT_TO_PX;
        const cx = (Number(chOff.getAttribute("x") || 0) / EMU_PER_PT) * PT_TO_PX;
        const cy = (Number(chOff.getAttribute("y") || 0) / EMU_PER_PT) * PT_TO_PX;
        const cw = (Number(chExt.getAttribute("cx") || 1) / EMU_PER_PT) * PT_TO_PX || 1;
        const ch = (Number(chExt.getAttribute("cy") || 1) / EMU_PER_PT) * PT_TO_PX || 1;
        const sx = gw / cw;
        const sy = gh / ch;

        for (const item of children) {
          elements.push({
            ...item,
            x: gx + (item.x - cx) * sx,
            y: gy + (item.y - cy) * sy,
            w: item.w * sx,
            h: item.h * sy,
          });
        }
      } else {
        elements.push(...children);
      }
    }
  }

  return elements;
}

async function resolveSlideBackground(slideDoc, layoutDoc, masterDoc, themeColors, zip, slideRels, layoutRels, masterRels) {
  const candidates = [
    { doc: slideDoc, rels: slideRels },
    { doc: layoutDoc, rels: layoutRels },
    { doc: masterDoc, rels: masterRels },
  ];

  for (const { doc, rels } of candidates) {
    if (!doc) continue;
    const cSld = firstChild(doc.documentElement, "cSld");
    const bg = firstChild(cSld, "bg");
    if (!bg) continue;

    const bgPr = firstChild(bg, "bgPr");
    if (bgPr) {
      const style = await parseFillStyle(bgPr, themeColors, zip, rels);
      if (style && style.background !== "transparent") return style;
    }

    const bgRef = firstChild(bg, "bgRef");
    if (bgRef) {
      const color = resolveColorNode(bgRef, themeColors);
      if (color) return { background: color };
    }
  }

  return { background: "#FFFFFF" };
}

export async function parsePptxToSlides(file, moduleMeta = {}) {
  const buffer = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const parser = new DOMParser();

  // 1. Read slide dimensions from ppt/presentation.xml
  let slideWidthPx = Math.round((12192000 / EMU_PER_PT) * PT_TO_PX); // 1280px (16:9)
  let slideHeightPx = Math.round((6858000 / EMU_PER_PT) * PT_TO_PX); // 720px
  const presFile = zip.file("ppt/presentation.xml");
  if (presFile) {
    const presDoc = parser.parseFromString(await presFile.async("string"), "application/xml");
    const sldSz = presDoc.getElementsByTagName("p:sldSz")[0];
    if (sldSz) {
      const cx = Number(sldSz.getAttribute("cx") || 12192000);
      const cy = Number(sldSz.getAttribute("cy") || 6858000);
      slideWidthPx = Math.round((cx / EMU_PER_PT) * PT_TO_PX);
      slideHeightPx = Math.round((cy / EMU_PER_PT) * PT_TO_PX);
    }
  }

  // 2. Parse theme colors
  const themePath = Object.keys(zip.files).find((p) => /^ppt\/theme\/theme\d+\.xml$/i.test(p));
  const themeXml = themePath ? await zip.file(themePath).async("string") : null;
  const themeColors = parseThemeColors(themeXml);

  // 3. Sort slides in presentation order
  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/i.test(path))
    .sort((a, b) => {
      const numA = Number(a.match(/slide(\d+)\.xml/i)[1]);
      const numB = Number(b.match(/slide(\d+)\.xml/i)[1]);
      return numA - numB;
    });

  const docCache = new Map();
  const relsCache = new Map();

  async function loadXmlDoc(path) {
    if (!path || !zip.file(path)) return null;
    if (!docCache.has(path)) {
      const xml = await zip.file(path).async("string");
      docCache.set(path, parser.parseFromString(xml, "application/xml"));
    }
    return docCache.get(path);
  }

  async function loadRelsCached(path) {
    if (!path) return {};
    if (!relsCache.has(path)) {
      relsCache.set(path, await parseRels(zip, path));
    }
    return relsCache.get(path);
  }

  const slides = [];

  for (let i = 0; i < slidePaths.length; i++) {
    const slidePath = slidePaths[i];
    const slideDoc = await loadXmlDoc(slidePath);
    const slideRels = await loadRelsCached(slidePath);

    const layoutRel = Object.values(slideRels).find((r) => r.type.includes("slideLayout"));
    const layoutPath = layoutRel?.target || "";
    const layoutDoc = await loadXmlDoc(layoutPath);
    const layoutRels = await loadRelsCached(layoutPath);

    const masterRel = Object.values(layoutRels).find((r) => r.type.includes("slideMaster"));
    const masterPath = masterRel?.target || "";
    const masterDoc = await loadXmlDoc(masterPath);
    const masterRels = await loadRelsCached(masterPath);

    const layoutPhMap = extractPlaceholders(layoutDoc);
    const masterPhMap = extractPlaceholders(masterDoc);

    const backgroundStyle = await resolveSlideBackground(
      slideDoc,
      layoutDoc,
      masterDoc,
      themeColors,
      zip,
      slideRels,
      layoutRels,
      masterRels
    );

    const cSld = firstChild(slideDoc?.documentElement, "cSld");
    const spTree = firstChild(cSld, "spTree");
    const elements = await parseSpTree(spTree, themeColors, zip, slideRels, layoutPhMap, masterPhMap);

    const paragraphs = Array.from(slideDoc.getElementsByTagName("a:p"))
      .map((p) =>
        Array.from(p.getElementsByTagName("a:t"))
          .map((t) => t.textContent || "")
          .join("")
          .trim()
      )
      .filter(Boolean);

    slides.push({
      slideNumber: i + 1,
      type: i === 0 ? "title" : "content",
      badge: i === 0 ? "Presentation Title" : `Slide ${i + 1}`,
      title: paragraphs[0] || `${moduleMeta.title || "Presentation"} — Slide ${i + 1}`,
      subtitle: paragraphs[1] || "",
      points: paragraphs.slice(1),
      widthPx: slideWidthPx,
      heightPx: slideHeightPx,
      backgroundStyle,
      elements,
    });
  }

  return slides;
}
