"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { FiExternalLink, FiMaximize2, FiImage, FiMonitor } from "react-icons/fi";
import { Project } from "@/lib/data";

interface ProjectCardProps {
  project: Project;
  index: number;
  isInView: boolean;
  cardWidth?: number;
}

const categoryColors: Record<string, string> = {
  Custom: "#3b82f6",
  WordPress: "#21759b",
  Shopify: "#96bf48",
};

const IFRAME_WIDTH = 1280;
const IFRAME_HEIGHT = 900;

export default function ProjectCard({ project, index, isInView, cardWidth = 300 }: ProjectCardProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [fullPreview, setFullPreview] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [scale, setScale] = useState(0.25);

  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const useScreenshot = project.previewMode === "screenshot" && !!project.screenshot;

  // Preview area height: 58% of card width
  const previewHeight = Math.round(cardWidth * 0.58);

  const updateScale = useCallback(() => {
    if (previewRef.current) {
      setScale(previewRef.current.offsetWidth / IFRAME_WIDTH);
    }
  }, []);

  // Lazy load via intersection observer
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setShouldLoad(true); },
      { threshold: 0.1 }
    );
    if (containerRef.current) observerRef.current.observe(containerRef.current);
    return () => observerRef.current?.disconnect();
  }, []);

  useEffect(() => {
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [updateScale]);

  const accentColor = categoryColors[project.category] || "#d4a853";
  const displayUrl = project.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <>
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: (index % 4) * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="group relative rounded-xl overflow-hidden card-hover"
        style={{ border: "1px solid rgba(255,255,255,0.06)", background: "#0f0f0f" }}
      >
        {/* Browser top bar */}
        <div className="browser-frame">
          <div className="browser-dots">
            <div className="browser-dot close" />
            <div className="browser-dot minimize" />
            <div className="browser-dot maximize" />
          </div>
          <div className="url-bar">{displayUrl}</div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Preview mode badge */}
            <span
              className="text-[8px] px-1.5 py-0.5 rounded flex items-center gap-0.5"
              style={{
                background: "rgba(255,255,255,0.04)",
                color: "#444",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {useScreenshot ? <FiImage size={8} /> : <FiMonitor size={8} />}
              {useScreenshot ? "Screenshot" : "Live"}
            </span>
            <span
              className="text-[9px] px-2 py-0.5 rounded-full font-medium"
              style={{
                background: `${accentColor}18`,
                color: accentColor,
                border: `1px solid ${accentColor}40`,
              }}
            >
              {project.category}
            </span>
          </div>
        </div>

        {/* Preview area */}
        <div
          ref={previewRef}
          className="relative overflow-hidden"
          style={{ height: `${previewHeight}px`, background: "#f0f0f0" }}
        >
          {useScreenshot ? (
            /* ── Screenshot mode ── */
            <Image
              src={project.screenshot!}
              alt={project.name}
              fill
              className="object-cover object-top"
              sizes={`${cardWidth}px`}
            />
          ) : (
            /* ── Live iframe mode ── */
            <>
              {/* Skeleton while loading */}
              {!iframeLoaded && !iframeError && (
                <div className="absolute inset-0 skeleton flex items-center justify-center z-10">
                  <div className="w-7 h-7 rounded-full border-2 border-[#d4a853]/30 border-t-[#d4a853] animate-spin" />
                </div>
              )}

              {/* Fallback for X-Frame-Options blocked sites */}
              {iframeError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10"
                  style={{ background: "#111" }}>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${accentColor}15`, border: `1px solid ${accentColor}30` }}
                  >
                    <FiExternalLink size={18} style={{ color: accentColor }} />
                  </div>
                  <p className="text-[#555] text-xs text-center px-4">Preview blocked</p>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
                    style={{ background: `${accentColor}15`, color: accentColor, border: `1px solid ${accentColor}30` }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Visit Site →
                  </a>
                </div>
              )}

              {/* Scaled iframe */}
              {shouldLoad && !iframeError && (
                <iframe
                  src={project.url}
                  title={project.name}
                  style={{
                    position: "absolute",
                    top: 0, left: 0,
                    width: `${IFRAME_WIDTH}px`,
                    height: `${IFRAME_HEIGHT}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    border: "none",
                    pointerEvents: "none",
                    opacity: iframeLoaded ? 1 : 0,
                    transition: "opacity 0.4s ease",
                  }}
                  onLoad={() => setIframeLoaded(true)}
                  onError={() => setIframeError(true)}
                  sandbox="allow-scripts allow-same-origin"
                  loading="lazy"
                />
              )}
            </>
          )}

          {/* Hover overlay */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            style={{ background: "rgba(10,10,10,0.88)", backdropFilter: "blur(4px)" }}
          >
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg"
              style={{ background: accentColor, color: "#0a0a0a" }}
              onClick={(e) => e.stopPropagation()}
            >
              <FiExternalLink size={14} />
              View Live
            </a>
            {!useScreenshot && !iframeError && (
              <button
                onClick={(e) => { e.stopPropagation(); setFullPreview(true); }}
                className="flex items-center gap-2 text-xs text-[#bbb] hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <FiMaximize2 size={12} />
                Full Preview
              </button>
            )}
            {useScreenshot && (
              <button
                onClick={(e) => { e.stopPropagation(); setFullPreview(true); }}
                className="flex items-center gap-2 text-xs text-[#bbb] hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <FiMaximize2 size={12} />
                Expand
              </button>
            )}
          </div>
        </div>

        {/* Card footer */}
        <div className="p-4">
          <h3 className="text-white font-semibold text-sm truncate">{project.name}</h3>
          <p className="text-[#555] text-xs mt-0.5 truncate">{displayUrl}</p>
        </div>
      </motion.div>

      {/* Full preview modal */}
      {fullPreview && (
        <div
          className="fixed inset-0 z-[9000] flex items-center justify-center p-2 sm:p-4 md:p-8"
          style={{ background: "rgba(0,0,0,0.97)", backdropFilter: "blur(10px)" }}
          onClick={() => setFullPreview(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-5xl rounded-2xl overflow-hidden flex flex-col"
            style={{ border: "1px solid rgba(255,255,255,0.1)", height: "80vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="browser-frame flex-shrink-0">
              <div className="browser-dots">
                <button onClick={() => setFullPreview(false)} className="browser-dot close cursor-pointer" />
                <div className="browser-dot minimize" />
                <div className="browser-dot maximize" />
              </div>
              <div className="url-bar text-[#aaa]">{project.url}</div>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#d4a853] text-xs hover:underline flex-shrink-0"
              >
                Open ↗
              </a>
            </div>

            {useScreenshot ? (
              <div className="flex-1 relative overflow-auto" style={{ background: "#111" }}>
                <Image
                  src={project.screenshot!}
                  alt={project.name}
                  width={1280}
                  height={900}
                  className="w-full h-auto"
                />
              </div>
            ) : (
              <iframe
                src={project.url}
                title={`${project.name} full preview`}
                className="flex-1 w-full"
                style={{ border: "none" }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}
