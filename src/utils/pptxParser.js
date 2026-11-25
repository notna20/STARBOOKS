import JSZip from "jszip";

export async function parsePptxToSlides(file, moduleMeta = {}) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => {
      const numA = Number(a.match(/slide(\d+)\.xml/)[1]);
      const numB = Number(b.match(/slide(\d+)\.xml/)[1]);
      return numA - numB;
    });

  const parser = new DOMParser();
  const slides = [];

  for (let i = 0; i < slidePaths.length; i++) {
    const xml = await zip.files[slidePaths[i]].async("string");
    const doc = parser.parseFromString(xml, "application/xml");

    const paragraphs = Array.from(doc.getElementsByTagName("a:p"))
      .map((p) =>
        Array.from(p.getElementsByTagName("a:t"))
          .map((t) => t.textContent)
          .join("")
          .trim()
      )
      .filter(Boolean);

    slides.push({
      badge: `Slide ${i + 1}`,
      title: paragraphs[0] || `${moduleMeta.title || "Presentation"} — Slide ${i + 1}`,
      subtitle: paragraphs[1] || "",
      points: paragraphs.slice(2),
    });
  }

  return slides;
}