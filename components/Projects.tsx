"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { projects, ProjectCategory } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";
import ProjectCard from "@/components/ProjectCard";

const categories: ProjectCategory[] = ["All", "Custom", "WordPress", "Shopify"];
const categoryMeta: Record<string, { color: string }> = {
  All: { color: "#d4a853" },
  Custom: { color: "#3b82f6" },
  WordPress: { color: "#21759b" },
  Shopify: { color: "#96bf48" },
};

const CARD_GAP = 20;

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>("All");
  const [viewWidth, setViewWidth] = useState(1200);
  const [vh, setVh] = useState(800);
  const sectionRef = useRef<HTMLElement>(null);

  // Compute card width so exactly 3 cards fill the visible area (2 on tablet, 1 on mobile)
  const cardsVisible = viewWidth < 640 ? 1 : viewWidth < 1024 ? 2 : 3;
  const leftPad = viewWidth < 640 ? 16 : Math.max((viewWidth - 1200) / 2, 24);
  const rightPad = viewWidth < 640 ? 16 : 80;
  const cardW = Math.max(Math.floor((viewWidth - leftPad - rightPad - (cardsVisible - 1) * CARD_GAP) / cardsVisible), 260);
  const CARD_STRIDE = cardW + CARD_GAP;

  const filtered =
    activeFilter === "All" ? projects : projects.filter((p) => p.category === activeFilter);

  const trackWidth = filtered.length * CARD_STRIDE - CARD_GAP;
  const scrollDistance = Math.max(0, trackWidth - viewWidth + rightPad);
  const sectionHeightPx = scrollDistance + vh;

  useEffect(() => {
    const update = () => {
      setViewWidth(window.innerWidth);
      setVh(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -scrollDistance]);
  const x = useSpring(rawX, { stiffness: 80, damping: 22, mass: 0.6 });
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const handleFilter = useCallback((cat: ProjectCategory) => {
    setActiveFilter(cat);
    if (sectionRef.current) {
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  return (
    <section id="projects" ref={sectionRef} style={{ height: `${sectionHeightPx}px` }}>
      {/* Sticky viewport */}
      <div className="sticky top-0 overflow-hidden flex flex-col" style={{ height: `${vh}px` }}>
        {/* BG gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 70% 40% at 50% 0%, rgba(212,168,83,0.05), transparent)",
          }}
        />

        {/* Header */}
        <div className="container-custom pt-10 sm:pt-14 md:pt-18 flex-shrink-0 relative z-10">
          <SectionHeading
            label="Portfolio"
            title="Featured Projects"
            subtitle="Scroll down to explore — filter by category below"
          />

          {/* Filter tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            {categories.map((cat) => {
              const isActive = activeFilter === cat;
              const color = categoryMeta[cat].color;
              const catCount =
                cat === "All" ? projects.length : projects.filter((p) => p.category === cat).length;
              return (
                <motion.button
                  key={cat}
                  onClick={() => handleFilter(cat)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium"
                  style={{
                    background: isActive ? color : "rgba(255,255,255,0.04)",
                    color: isActive ? "#0a0a0a" : "#888",
                    border: isActive ? `1px solid ${color}` : "1px solid rgba(255,255,255,0.08)",
                    boxShadow: isActive ? `0 4px 20px ${color}50` : "none",
                    transition: "all 0.25s",
                  }}
                >
                  {cat}
                  <span
                    style={{
                      background: isActive ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.08)",
                      color: isActive ? "#0a0a0a" : "#666",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "1px 6px",
                      borderRadius: "10px",
                    }}
                  >
                    {catCount}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Horizontal track */}
        <div className="flex-1 overflow-hidden relative flex items-center">
          {/* Left/right fade masks */}
          <div className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to right, #0a0a0a, transparent)" }} />
          <div className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to left, #0a0a0a, transparent)" }} />

          <motion.div
            className="flex items-stretch"
            style={{
              x,
              paddingLeft: `${leftPad}px`,
              paddingRight: `${rightPad}px`,
              gap: `${CARD_GAP}px`,
            }}
          >
            {filtered.map((project, index) => (
              <div key={project.id} style={{ width: `${cardW}px`, flexShrink: 0 }}>
                <ProjectCard project={project} index={index} isInView={true} cardWidth={cardW} />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom progress bar */}
        <div className="container-custom pb-5 flex-shrink-0 relative z-10">
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.06)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{
                  width: progressWidth,
                  background: "linear-gradient(90deg, #d4a853, #e8c07a)",
                  boxShadow: "0 0 8px rgba(212,168,83,0.5)",
                }}
              />
            </div>
            <span className="text-[#555] text-xs whitespace-nowrap">
              {filtered.length} projects
            </span>
            <motion.span
              className="text-[#333] text-xs hidden md:block"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              scroll to explore →
            </motion.span>
          </div>
          <p className="text-[#2a2a2a] text-[11px] mt-2 text-center">
            * Some sites block iframe embedding — hover card to open directly.
          </p>
        </div>
      </div>
    </section>
  );
}
