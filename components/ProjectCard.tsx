"use client";

import { motion } from "framer-motion";
import { FiArrowUpRight, FiExternalLink, FiGlobe } from "react-icons/fi";
import { Project } from "@/lib/data";

interface ProjectCardProps {
  project: Project;
  index: number;
  isInView?: boolean;
}

const categoryColors: Record<string, string> = {
  Custom: "#3b82f6",
  WordPress: "#21759b",
  Shopify: "#96bf48",
};

const categoryBackgrounds: Record<string, string> = {
  Custom: "linear-gradient(145deg, rgba(59,130,246,0.18), rgba(59,130,246,0.05) 55%, rgba(10,10,10,0.95))",
  WordPress: "linear-gradient(145deg, rgba(33,117,155,0.18), rgba(33,117,155,0.05) 55%, rgba(10,10,10,0.95))",
  Shopify: "linear-gradient(145deg, rgba(150,191,72,0.2), rgba(150,191,72,0.05) 55%, rgba(10,10,10,0.95))",
};

function toDisplayUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function toDomainLabel(displayUrl: string) {
  const host = displayUrl.split("/")[0] ?? displayUrl;
  const root = host.split(".").slice(-2, -1)[0] ?? host;
  return root.charAt(0).toUpperCase() + root.slice(1);
}

export default function ProjectCard({ project, index, isInView = true }: ProjectCardProps) {
  const accentColor = categoryColors[project.category] || "#d4a853";
  const accentBackground =
    categoryBackgrounds[project.category] ||
    "linear-gradient(145deg, rgba(212,168,83,0.2), rgba(212,168,83,0.05) 55%, rgba(10,10,10,0.95))";

  const displayUrl = toDisplayUrl(project.url);
  const domainLabel = toDomainLabel(displayUrl);

  return (
    <motion.article
      initial={{ opacity: 0, y: 34 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: (index % 4) * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -5, boxShadow: `0 24px 60px ${accentColor}1f` }}
      className="group relative rounded-2xl overflow-hidden h-full"
      style={{
        border: `1px solid ${accentColor}2a`,
        background: "rgba(14,14,14,0.92)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div className="browser-frame">
        <div className="browser-dots">
          <div className="browser-dot close" />
          <div className="browser-dot minimize" />
          <div className="browser-dot maximize" />
        </div>
        <div className="url-bar">{displayUrl}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="text-[8px] px-1.5 py-0.5 rounded"
            style={{
              background: "rgba(255,255,255,0.04)",
              color: "#666",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            Snapshot
          </span>
          <span
            className="text-[9px] px-2 py-0.5 rounded-full font-medium"
            style={{
              background: `${accentColor}18`,
              color: accentColor,
              border: `1px solid ${accentColor}44`,
            }}
          >
            {project.category}
          </span>
        </div>
      </div>

      <div className="relative h-48 sm:h-52 overflow-hidden" style={{ background: accentBackground }}>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 45%, rgba(10,10,10,0.2) 100%)",
          }}
        />
        <div
          className="absolute -top-16 -right-10 w-56 h-56 rounded-full"
          style={{ background: `${accentColor}2b`, filter: "blur(2px)" }}
        />
        <div
          className="absolute -bottom-14 -left-10 w-44 h-44 rounded-full"
          style={{ background: "rgba(255,255,255,0.05)", filter: "blur(2px)" }}
        />

        <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
          <div
            className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full w-fit"
            style={{
              background: "rgba(10,10,10,0.45)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#d9d9d9",
            }}
          >
            <FiGlobe size={12} />
            <span className="truncate max-w-55">{displayUrl}</span>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[3px] text-[#d0d0d0] mb-1">Fast Preview</p>
            <h3 className="text-white font-bold text-2xl sm:text-3xl leading-none mb-2">{domainLabel}</h3>
            <p className="text-[#d8d8d8] text-xs sm:text-sm leading-relaxed max-w-xs">
              Lightweight project snapshot. Open the real website directly for the full experience.
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <h3 className="text-white font-semibold text-sm sm:text-base truncate">{project.name}</h3>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[#595959] text-xs truncate">{displayUrl}</p>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full shrink-0"
            style={{
              background: `${accentColor}1a`,
              color: accentColor,
              border: `1px solid ${accentColor}40`,
            }}
          >
            Visit Site
            <FiExternalLink size={12} />
          </a>
        </div>
        <p className="text-[11px] text-[#4f4f4f] mt-2">Live iframe loading removed for smoother browsing.</p>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
      />

      <motion.div
        className="absolute top-4 right-4 text-bg w-7 h-7 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100"
        style={{ background: accentColor }}
        initial={false}
        animate={{ rotate: isInView ? 0 : -10 }}
      >
        <FiArrowUpRight size={12} />
      </motion.div>
    </motion.article>
  );
}
