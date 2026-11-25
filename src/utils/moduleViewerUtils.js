import JSZip from "jszip";

// Utility helpers for creating sample viewable files, extracting PPTX slides, and managing module blob URLs.

export function createSamplePdfBlob(title = "STARBOOKS Module", subject = "Science") {
  const safeTitle = title.replace(/[()\\]/g, "");
  const safeSubject = subject.replace(/[()\\]/g, "");
  const content = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    "4 0 obj << /Length 260 >> stream",
    "BT",
    "/F1 22 Tf 50 720 Td (DOST STARBOOKS - Learning Module) Tj",
    `/F1 14 Tf 0 -36 Td (${safeTitle}) Tj`,
    `/F1 12 Tf 0 -28 Td (Subject: ${safeSubject} | Department of Science and Technology) Tj`,
    "0 -22 Td (Official Digitized Learning Resource - STARBOOKS Offline Academy) Tj",
    "0 -20 Td (Covers Core Concepts, Discussion, Activities, and Learning Assessments.) Tj",
    "ET",
    "endstream endobj",
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "xref",
    "0 6",
    "0000000000 65535 f ",
    "0000000009 00000 n ",
    "0000000058 00000 n ",
    "0000000115 00000 n ",
    "0000000244 00000 n ",
    "0000000556 00000 n ",
    "trailer << /Size 6 /Root 1 0 R >>",
    "startxref",
    "626",
    "%%EOF",
  ].join("\n");

  return new Blob([content], { type: "application/pdf" });
}

export function createSamplePdfBlobUrl(title, subject) {
  if (typeof window === "undefined" || !window.URL) return null;
  const blob = createSamplePdfBlob(title, subject);
  return URL.createObjectURL(blob);
}

// Generate structured default presentation slides for modules or fallbacks
export function createDefaultSlides(module) {
  const title = module.title || "Module Presentation";
  const subject = module.subject || "General Science";
  const grade = module.grade_level || "High School";
  const desc = module.description || "Comprehensive digitized learning material from DOST STARBOOKS.";

  return [
    {
      slideNumber: 1,
      type: "title",
      title: title,
      subtitle: `${subject} • ${grade}`,
      badge: "DOST STARBOOKS Learning Resource",
      points: [
        "Philippine Science Heritage & Technology Academy",
        "Official DOST Digitized Curriculum Module",
        desc,
      ],
    },
    {
      slideNumber: 2,
      type: "content",
      title: "Learning Objectives",
      subtitle: "Expected Knowledge and Skills",
      badge: "Curriculum Competencies",
      points: [
        `Understand core principles and theoretical framework of ${subject}.`,
        "Analyze real-world scenarios, environmental factors, and scientific applications.",
        "Demonstrate critical thinking through guided exercises and structured assessments.",
        "Synthesize key takeaways aligned with DepEd and DOST science standards.",
      ],
    },
    {
      slideNumber: 3,
      type: "content",
      title: "Core Topic Overview",
      subtitle: "Essential Concepts & Discussion",
      badge: "Key Discussion",
      points: [
        desc,
        "Interactive diagrams, conceptual models, and guided illustrations are included in this module.",
        "Laboratory methods, observational data, and evidence-based analysis.",
        "Integration of local Philippine STEM research and community safety protocols.",
      ],
    },
    {
      slideNumber: 4,
      type: "summary",
      title: "Summary & Practical Assessment",
      subtitle: "Review & Activity Guide",
      badge: "Evaluation",
      points: [
        "Review module vocabulary, definitions, and standard mathematical/scientific formulas.",
        "Complete the end-of-quarter chapter exercises and practical case studies.",
        "Submit completed activity sheets to your assigned subject teacher via STARBOOKS.",
      ],
    },
  ];
}

// Extract XML slide texts from an uploaded .pptx (OpenXML ZIP archive) using JSZip
export async function parsePptxFile(file, moduleInfo = {}) {
  try {
    const buffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buffer);

    const slidePaths = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = parseInt(a.match(/slide(\d+)\.xml/i)[1], 10);
        const numB = parseInt(b.match(/slide(\d+)\.xml/i)[1], 10);
        return numA - numB;
      });

    if (slidePaths.length > 0) {
      const parser = new DOMParser();
      const parsedSlides = [];

      for (let idx = 0; idx < slidePaths.length; idx++) {
        const xmlText = await zip.files[slidePaths[idx]].async("string");
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        const paragraphs = Array.from(xmlDoc.getElementsByTagName("a:p"))
          .map((pNode) =>
            Array.from(pNode.getElementsByTagName("a:t"))
              .map((tNode) => tNode.textContent || "")
              .join("")
              .trim()
          )
          .filter(Boolean);

        const slideTitle = paragraphs[0] || `Slide ${idx + 1}`;
        const points = paragraphs.slice(1);

        parsedSlides.push({
          slideNumber: idx + 1,
          type: idx === 0 ? "title" : "content",
          title: slideTitle,
          subtitle:
            idx === 0
              ? moduleInfo.subject
                ? `${moduleInfo.subject} • ${moduleInfo.grade_level || ""}`
                : file.name
              : `Slide ${idx + 1} of ${slidePaths.length}`,
          badge: idx === 0 ? "Presentation Title" : `Slide ${idx + 1}`,
          points:
            points.length > 0
              ? points
              : [moduleInfo.description || "Slide content extracted from uploaded PowerPoint presentation."],
        });
      }

      return parsedSlides;
    }
  } catch (err) {
    console.warn("Failed to parse PPTX slides, falling back to structured presentation deck:", err);
  }

  // Graceful fallback for legacy binary .ppt or unreadable archives
  return createDefaultSlides(moduleInfo);
}