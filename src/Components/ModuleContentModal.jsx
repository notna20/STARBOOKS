import { useEffect, useMemo, useRef, useState } from "react";
import { createDefaultSlides } from "../utils/moduleViewerUtils";
import { parsePptxToSlides } from "../utils/pptxParser";

function getShapeBorderRadius(prstGeom) {
  if (prstGeom === "ellipse") return "9999px";
  if (prstGeom === "roundRect") return "12px";
  return "0px";
}

function SlideDesignCanvas({ slide, scale }) {
  const widthPx = slide.widthPx || 1280;
  const heightPx = slide.heightPx || 720;
  const bgStyle = slide.backgroundStyle || { background: "#FFFFFF" };

  return (
    <div
      className="relative overflow-hidden shadow-lg ring-1 ring-slate-200 bg-white shrink-0"
      style={{
        width: `${widthPx * scale}px`,
        height: `${heightPx * scale}px`,
      }}
    >
      <div
        className="origin-top-left relative overflow-hidden"
        style={{
          width: `${widthPx}px`,
          height: `${heightPx}px`,
          transform: `scale(${scale})`,
          ...bgStyle,
        }}
      >
        {(slide.elements || []).map((el, idx) => {
          const baseStyle = {
            position: "absolute",
            left: `${el.x}px`,
            top: `${el.y}px`,
            width: `${el.w}px`,
            height: `${el.h}px`,
            transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
            transformOrigin: "center center",
          };

          if (el.kind === "image") {
            return (
              <img
                key={idx}
                src={el.src}
                alt=""
                draggable={false}
                style={{
                  ...baseStyle,
                  objectFit: "contain",
                }}
              />
            );
          }

          if (el.kind === "table") {
            return (
              <div key={idx} style={{ ...baseStyle, overflow: "hidden" }}>
                <table className="w-full h-full border-collapse table-fixed">
                  <tbody>
                    {(el.rows || []).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="border border-slate-300 px-2 py-1 align-middle"
                            style={cell.fill || undefined}
                          >
                            {(cell.paragraphs || []).map((p, pIdx) => (
                              <div key={pIdx} style={{ textAlign: p.align || "left" }}>
                                {p.runs.map((run, runIdx) => (
                                  <span
                                    key={runIdx}
                                    style={{
                                      fontSize: `${run.fontSizePx}px`,
                                      fontWeight: run.bold ? 700 : 400,
                                      fontStyle: run.italic ? "italic" : "normal",
                                      textDecoration: run.underline ? "underline" : "none",
                                      color: run.color || "#1E293B",
                                    }}
                                  >
                                    {run.text}
                                  </span>
                                ))}
                              </div>
                            ))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          return (
            <div
              key={idx}
              style={{
                ...baseStyle,
                ...(el.fill || {}),
                border: el.border || undefined,
                borderRadius: getShapeBorderRadius(el.prstGeom),
                display: "flex",
                flexDirection: "column",
                justifyContent: el.verticalAlign || "flex-start",
                padding: "8px 12px",
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              {(el.paragraphs || []).map((p, pIdx) => (
                <div
                  key={pIdx}
                  style={{
                    textAlign: p.align || "left",
                    paddingLeft: p.lvl ? `${p.lvl * 20}px` : undefined,
                    marginBottom: "4px",
                    lineHeight: 1.25,
                    wordBreak: "break-word",
                  }}
                >
                  {p.bullet && (
                    <span
                      style={{
                        marginRight: "8px",
                        fontSize: `${p.runs[0]?.fontSizePx || 18}px`,
                        color: p.runs[0]?.color || "#1E293B",
                      }}
                    >
                      {p.bullet}
                    </span>
                  )}
                  {p.runs.map((run, runIdx) =>
                    run.text === "\n" ? (
                      <br key={runIdx} />
                    ) : (
                      <span
                        key={runIdx}
                        style={{
                          fontSize: `${run.fontSizePx}px`,
                          fontWeight: run.bold ? 700 : 400,
                          fontStyle: run.italic ? "italic" : "normal",
                          textDecoration: run.underline ? "underline" : "none",
                          color: run.color || "#1E293B",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {run.text}
                      </span>
                    )
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ModuleContentModal({ module, onClose, readOnly = false }) {
  if (!module) return null;
  return (
    <ModuleContentModalBody
      key={module.id ?? module.file_name ?? "module"}
      module={module}
      onClose={onClose}
      readOnly={readOnly}
    />
  );
}

function ModuleContentModalBody({ module, onClose, readOnly }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [richSlides, setRichSlides] = useState(null);
  const [stageSize, setStageSize] = useState({ width: 960, height: 540 });

  const viewerRef = useRef(null);
  const stageRef = useRef(null);

  const isPdf =
    (module.file_type || "").toUpperCase() === "PDF" ||
    (module.file_name || "").toLowerCase().endsWith(".pdf");
  const isPpt =
    (module.file_type || "").toUpperCase().startsWith("PPT") ||
    /\.(ppt|pptx)$/i.test(module.file_name || "");

  // If a PPTX module was stored without rich element layout data, parse its blob/url on open
  useEffect(() => {
    let active = true;
    if (!isPpt) return undefined;

    const existingHasElements =
      Array.isArray(module.slides) &&
      module.slides.some((s) => Array.isArray(s.elements) && s.elements.length > 0);
    if (existingHasElements) return undefined;

    const isPptx =
      (module.file_name || "").toLowerCase().endsWith(".pptx") ||
      (module.file_type || "").toUpperCase() === "PPTX";
    if (!isPptx) return undefined;

    const loadRichSlides = async () => {
      try {
        let sourceBuffer = null;
        if (module.file_blob instanceof Blob) {
          sourceBuffer = await module.file_blob.arrayBuffer();
        } else if (module.file_url) {
          const response = await fetch(module.file_url);
          if (response.ok) {
            sourceBuffer = await response.arrayBuffer();
          }
        }
        if (!sourceBuffer || !active) return;

        const parsed = await parsePptxToSlides(sourceBuffer, module);
        if (active && parsed.length > 0) {
          setRichSlides(parsed);
        }
      } catch (err) {
        console.warn("Could not load original PPTX design:", err);
      }
    };

    loadRichSlides();
    return () => {
      active = false;
    };
  }, [module, isPpt]);

  const slides = useMemo(() => {
    if (!module) return [];
    if (richSlides && richSlides.length > 0) return richSlides;
    if (module.slides && module.slides.length > 0) return module.slides;
    return readOnly ? [] : createDefaultSlides(module);
  }, [module, readOnly, richSlides]);

  const currentSlide = slides[currentSlideIndex] || slides[0];
  const hasOriginalDesign = Boolean(
    currentSlide && Array.isArray(currentSlide.elements) && currentSlide.elements.length > 0
  );

  // Track stage size for proportional slide scaling
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isFullscreen, showSidebar, isPpt, module]);

  // Sync fullscreen state with browser fullscreen API
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && viewerRef.current?.requestFullscreen) {
        await viewerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  // Keyboard shortcuts (Escape, Arrow keys, F for fullscreen)
  useEffect(() => {
    if (!module) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) {
          document.exitFullscreen?.();
        } else if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
        return;
      }

      if (!isPpt) return;

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
        setIsPlaying(false);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
        setIsPlaying(false);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [module, isPpt, slides.length, isFullscreen, onClose]);

  // Auto-slideshow effect
  useEffect(() => {
    if (!isPlaying || !isPpt || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPlaying, isPpt, slides.length]);

  const slideWidthPx = currentSlide?.widthPx || 1280;
  const slideHeightPx = currentSlide?.heightPx || 720;
  const paddingPx = isFullscreen ? 24 : 32;
  const availableW = Math.max(240, stageSize.width - paddingPx);
  const availableH = Math.max(180, stageSize.height - paddingPx);
  const slideScale = Math.min(availableW / slideWidthPx, availableH / slideHeightPx);

  const handleDownload = () => {
    if (module.file_url) {
      const a = document.createElement("a");
      a.href = module.file_url;
      a.download = module.file_name || "module-file";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      alert("File is being prepared for download.");
    }
  };

  const handleOpenNewTab = () => {
    if (module.file_url) {
      window.open(module.file_url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-view-mode={readOnly ? "student-read-only" : "library"}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md overflow-hidden ${
        isFullscreen ? "p-0" : "p-2 sm:p-3"
      }`}
    >
      <div
        ref={viewerRef}
        className={`flex flex-col w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
          isFullscreen
            ? "h-screen max-w-none rounded-none border-0 bg-white text-slate-900"
            : isPpt
              ? "max-w-[96vw] h-[95vh] rounded-2xl shadow-2xl border border-slate-200 bg-white text-slate-900"
              : "max-w-6xl h-[92vh] max-h-[900px] rounded-2xl shadow-2xl border border-slate-700/60 bg-slate-900 text-white"
        }`}
      >
        {/* Modal Top Header Bar */}
        <div
          className={`px-5 py-3 flex items-center justify-between gap-4 shrink-0 border-b ${
            isPpt
              ? "bg-white border-slate-200 text-slate-900"
              : "bg-slate-900/95 border-slate-800 text-white"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider ${
                isPdf
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                  : "bg-orange-100 text-orange-700 border border-orange-200"
              }`}
            >
              {module.file_type || (isPdf ? "PDF" : "PPT")}
            </span>
            <div className="min-w-0">
              <h3
                className={`font-bold text-base truncate max-w-md sm:max-w-xl ${
                  isPpt ? "text-slate-900" : "text-slate-100"
                }`}
                title={module.title}
              >
                {module.title}
              </h3>
              <p
                className={`text-xs truncate flex items-center gap-2 ${
                  isPpt ? "text-slate-500" : "text-slate-400"
                }`}
              >
                <span>{module.grade_level}</span>
                <span>•</span>
                <span>{module.subject}</span>
                <span>•</span>
                <span className="font-mono">
                  {module.file_name} ({module.file_size})
                </span>
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {isPpt && (
              <>
                <button
                  type="button"
                  onClick={() => setShowSidebar((prev) => !prev)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer border border-slate-200"
                  title={showSidebar ? "Hide slide list for a wider view" : "Show slide list"}
                >
                  <span>📑</span> {showSidebar ? "Hide Slides" : "Show Slides"}
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                  title={isFullscreen ? "Exit Fullscreen (Esc)" : "View Fullscreen (F)"}
                >
                  <span>{isFullscreen ? "🗗" : "⛶"}</span>
                  <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
                </button>
              </>
            )}

            {isPdf && module.file_url && (
              <button
                type="button"
                onClick={handleOpenNewTab}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-700"
                title="Open PDF in a new browser tab"
              >
                <span>↗</span> Open Tab
              </button>
            )}

            {module.file_url && (
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                title="Download original uploaded file"
              >
                <span>⬇</span> Download
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen?.();
                }
                onClose();
              }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors cursor-pointer border ${
                isPpt
                  ? "bg-slate-100 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-slate-600 border-slate-200"
                  : "bg-slate-800 hover:bg-rose-600/80 hover:text-white text-slate-400 border-slate-700"
              }`}
              aria-label="Close viewer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div
          className={`flex-1 overflow-hidden flex flex-col relative ${
            isPpt ? "bg-white" : "bg-slate-950"
          }`}
        >
          {/* PDF Viewer Mode */}
          {isPdf ? (
            <div className="flex-1 w-full h-full relative flex flex-col">
              {module.file_url ? (
                <iframe
                  src={module.file_url}
                  className="w-full h-full border-0 bg-white"
                  title={module.title}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-900">
                  <span className="text-5xl mb-3">📄</span>
                  <h4 className="text-lg font-bold text-slate-200">PDF File Preview</h4>
                  <p className="text-sm text-slate-400 mt-1 max-w-md">
                    {module.file_name} is uploaded to DOST STARBOOKS.
                  </p>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-semibold transition-colors"
                  >
                    Download PDF File
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* PowerPoint Presentation Viewer Mode (White Background + Original Design) */
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-white">
              {/* Left Slide Thumbnails Drawer */}
              {showSidebar && (
                <div className="w-full md:w-52 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-3 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-2 shrink-0">
                  <div className="hidden md:flex items-center justify-between pb-2 mb-1 border-b border-slate-200 px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Slides ({slides.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className={`text-xs px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                        isPlaying
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
                      }`}
                    >
                      {isPlaying ? "⏸ Pause" : "▶ Play"}
                    </button>
                  </div>

                  {slides.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentSlideIndex(idx);
                        setIsPlaying(false);
                      }}
                      className={`text-left p-2.5 rounded-xl transition-all cursor-pointer border flex flex-col gap-1 shrink-0 w-36 md:w-full ${
                        currentSlideIndex === idx
                          ? "bg-white border-indigo-500 text-slate-900 shadow-sm ring-2 ring-indigo-100"
                          : "bg-white/70 border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-slate-400">#{idx + 1}</span>
                        {currentSlideIndex === idx && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        )}
                      </div>
                      <p className="text-xs font-semibold truncate leading-tight">
                        {s.title}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {/* Main Presentation Screen Canvas (White Background) */}
              <div className="flex-1 flex flex-col overflow-hidden bg-white">
                <div
                  ref={stageRef}
                  className="flex-1 flex items-center justify-center overflow-hidden bg-white p-2 sm:p-4"
                >
                  {slides.length === 0 ? (
                    <div className="flex h-full w-full items-center justify-center p-8 text-center">
                      <div>
                        <p className="text-base font-bold text-slate-800">This presentation could not be previewed.</p>
                        <p className="mt-2 text-sm text-slate-500">
                          Use Download to open the original file.
                        </p>
                      </div>
                    </div>
                  ) : hasOriginalDesign ? (
                    <SlideDesignCanvas slide={currentSlide} scale={slideScale} />
                  ) : (
                    /* Fallback white slide card when no original PPTX layout elements exist */
                    <div
                      className="flex flex-col bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-lg justify-between overflow-y-auto"
                      style={{
                        width: `${Math.min(availableW, (availableH * 16) / 9)}px`,
                        height: `${Math.min(availableH, (availableW * 9) / 16)}px`,
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4 mb-4">
                          <span className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                            {currentSlide.badge || `Slide ${currentSlideIndex + 1}`}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {currentSlideIndex + 1} / {slides.length}
                          </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2">
                          {currentSlide.title}
                        </h2>
                        {currentSlide.subtitle && (
                          <p className="text-sm sm:text-base text-indigo-600 font-medium mb-6">
                            {currentSlide.subtitle}
                          </p>
                        )}

                        <div className="space-y-3.5 mt-6">
                          {currentSlide.points &&
                            currentSlide.points.map((point, pIdx) => (
                              <div
                                key={pIdx}
                                className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-slate-800 text-sm sm:text-base leading-relaxed"
                              >
                                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 shrink-0 mt-2" />
                                <span className="flex-1">{point}</span>
                              </div>
                            ))}
                        </div>
                      </div>

                      <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                          <span>🏛️</span> DOST STARBOOKS Digitized Presentation
                        </span>
                        <span>
                          {module.grade_level} • {module.subject}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Slide Navigation Bar */}
                <div className="px-5 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
                      setIsPlaying(false);
                    }}
                    disabled={currentSlideIndex === 0}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
                  >
                    <span>◀</span> Previous Slide
                  </button>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500">
                      Slide <strong className="text-slate-900">{currentSlideIndex + 1}</strong> of{" "}
                      {slides.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="md:hidden text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                    >
                      {isPlaying ? "⏸ Pause" : "▶ Play"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
                      setIsPlaying(false);
                    }}
                    disabled={currentSlideIndex === slides.length - 1}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                  >
                    Next Slide <span>▶</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
