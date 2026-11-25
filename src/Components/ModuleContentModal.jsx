import { useEffect, useState } from "react";
import { createDefaultSlides } from "../utils/moduleViewerUtils";

export default function ModuleContentModal({ module, onClose }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!module) return null;

  const isPdf = (module.file_type || "").toUpperCase() === "PDF" || (module.file_name || "").toLowerCase().endsWith(".pdf");
  const isPpt = (module.file_type || "").toUpperCase().startsWith("PPT") || /\.(ppt|pptx)$/i.test(module.file_name || "");

  // Slide list for PPT / PPTX presentations
  const slides = (module.slides && module.slides.length > 0) ? module.slides : createDefaultSlides(module);
  const currentSlide = slides[currentSlideIndex] || slides[0];

  // Auto-slideshow effect
  useEffect(() => {
    if (!isPlaying || !isPpt || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPlaying, isPpt, slides.length]);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-2 sm:p-4 md:p-6 overflow-hidden"
    >
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl flex flex-col w-full max-w-6xl h-[92vh] max-h-[900px] overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Header Bar */}
        <div className="bg-slate-900/95 border-b border-slate-800 px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider ${
              isPdf
                ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                : "bg-orange-500/20 text-orange-400 border border-orange-500/30"
            }`}>
              {module.file_type || (isPdf ? "PDF" : "PPT")}
            </span>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-100 text-base truncate max-w-md sm:max-w-xl" title={module.title}>
                {module.title}
              </h3>
              <p className="text-xs text-slate-400 truncate flex items-center gap-2">
                <span>{module.grade_level}</span>
                <span>•</span>
                <span>{module.subject}</span>
                <span>•</span>
                <span className="font-mono text-slate-500">{module.file_name} ({module.file_size})</span>
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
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
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-600/80 hover:text-white text-slate-400 flex items-center justify-center font-bold text-sm transition-colors cursor-pointer border border-slate-700"
              aria-label="Close viewer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-950 relative">
          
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
            /* PowerPoint Presentation Viewer Mode */
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              
              {/* Left Slide Thumbnails Drawer */}
              <div className="w-full md:w-60 bg-slate-900/90 border-b md:border-b-0 md:border-r border-slate-800 p-3 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-2 shrink-0">
                <div className="hidden md:flex items-center justify-between pb-2 mb-1 border-b border-slate-800 px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Slides ({slides.length})</span>
                  <button
                    type="button"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`text-xs px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer ${
                      isPlaying ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-slate-800 text-slate-400 hover:text-white"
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
                        ? "bg-indigo-600/20 border-indigo-500 text-white shadow-sm"
                        : "bg-slate-800/60 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-500">#{idx + 1}</span>
                      {currentSlideIndex === idx && (
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                      )}
                    </div>
                    <p className="text-xs font-semibold truncate leading-tight">
                      {s.title}
                    </p>
                  </button>
                ))}
              </div>

              {/* Main Presentation Screen Canvas */}
              <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 md:p-8">
                
                {/* 16:9 Presentation Slide Card */}
                <div className="flex-1 flex flex-col bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 md:p-10 shadow-2xl relative overflow-y-auto justify-between backdrop-blur-sm">
                  
                  {/* Slide Top Badge & Category */}
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold rounded-full uppercase tracking-wider">
                        {currentSlide.badge || `Slide ${currentSlideIndex + 1}`}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {currentSlideIndex + 1} / {slides.length}
                      </span>
                    </div>

                    {/* Slide Heading */}
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-2">
                      {currentSlide.title}
                    </h2>
                    {currentSlide.subtitle && (
                      <p className="text-sm sm:text-base text-indigo-300 font-medium mb-6">
                        {currentSlide.subtitle}
                      </p>
                    )}

                    {/* Slide Bullet Points / Paragraphs */}
                    <div className="space-y-3.5 mt-6">
                      {currentSlide.points && currentSlide.points.map((point, pIdx) => (
                        <div
                          key={pIdx}
                          className="flex items-start gap-3 bg-slate-800/40 border border-slate-700/40 rounded-xl p-3.5 text-slate-200 text-sm sm:text-base leading-relaxed hover:bg-slate-800/70 transition-colors"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-orange-400 to-rose-400 shrink-0 mt-2" />
                          <span className="flex-1">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Slide Footer */}
                  <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 font-semibold text-slate-400">
                      <span>🏛️</span> DOST STARBOOKS Digitized Presentation
                    </span>
                    <span>{module.grade_level} • {module.subject}</span>
                  </div>
                </div>

                {/* Bottom Slide Navigation Bar */}
                <div className="mt-4 flex items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
                      setIsPlaying(false);
                    }}
                    disabled={currentSlideIndex === 0}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                  >
                    <span>◀</span> Previous Slide
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-400">
                      Slide <strong className="text-white">{currentSlideIndex + 1}</strong> of {slides.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
                      setIsPlaying(false);
                    }}
                    disabled={currentSlideIndex === slides.length - 1}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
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
