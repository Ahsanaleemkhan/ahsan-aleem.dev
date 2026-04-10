"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { projects, ProjectCategory } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";
import ProjectCard from "@/components/ProjectCard";

const categories: ProjectCategory[] = ["All", "Custom", "WordPress", "Shopify"];

const categoryMeta: Record<string, { color: string; bg: string }> = {
  All: { color: "#d4a853", bg: "rgba(212,168,83,0.1)" },
  Custom: { color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  WordPress: { color: "#21759b", bg: "rgba(33,117,155,0.12)" },
  Shopify: { color: "#96bf48", bg: "rgba(150,191,72,0.12)" },
};

const CAROUSEL_GAP = 20;
const AUTOPLAY_MS = 3200;

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>("All");
  const [cardsPerView, setCardsPerView] = useState(3);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);

  const filtered =
    activeFilter === "All" ? projects : projects.filter((project) => project.category === activeFilter);

  const maxSlide = Math.max(0, filtered.length - cardsPerView);

  useEffect(() => {
    const updateCardsPerView = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setCardsPerView(1);
      } else if (width < 1024) {
        setCardsPerView(2);
      } else {
        setCardsPerView(3);
      }

      setCurrentSlide(0);
    };

    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const scrollToSlide = useCallback(
    (slide: number, behavior: ScrollBehavior = "smooth") => {
      const viewport = viewportRef.current;
      const clamped = Math.max(0, Math.min(slide, maxSlide));

      setCurrentSlide(clamped);
      if (!viewport) return;

      const step = (viewport.clientWidth + CAROUSEL_GAP) / cardsPerView;
      viewport.scrollTo({ left: clamped * step, behavior });
    },
    [cardsPerView, maxSlide],
  );

  const goPrev = useCallback(() => {
    if (maxSlide === 0) return;
    scrollToSlide(currentSlide <= 0 ? maxSlide : currentSlide - 1);
  }, [currentSlide, maxSlide, scrollToSlide]);

  const goNext = useCallback(() => {
    if (maxSlide === 0) return;
    scrollToSlide(currentSlide >= maxSlide ? 0 : currentSlide + 1);
  }, [currentSlide, maxSlide, scrollToSlide]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.scrollTo({ left: 0, behavior: "auto" });
  }, [activeFilter, cardsPerView, scrollToSlide]);

  useEffect(() => {
    if (isPaused || maxSlide === 0) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => {
        const next = prev >= maxSlide ? 0 : prev + 1;
        const viewport = viewportRef.current;

        if (viewport) {
          const step = (viewport.clientWidth + CAROUSEL_GAP) / cardsPerView;
          viewport.scrollTo({ left: next * step, behavior: "smooth" });
        }

        return next;
      });
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [cardsPerView, isPaused, maxSlide]);

  return (
    <section
      id="projects"
      className="section-padding relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 62% 44% at 50% -8%, rgba(212,168,83,0.08), transparent 70%)",
      }}
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute top-12 left-[8%] w-56 h-56 rounded-full"
          style={{ background: "rgba(33,117,155,0.08)", filter: "blur(60px)" }}
        />
        <div
          className="absolute bottom-8 right-[10%] w-64 h-64 rounded-full"
          style={{ background: "rgba(150,191,72,0.07)", filter: "blur(70px)" }}
        />
      </div>

      <div className="container-custom relative z-10">
        <SectionHeading
          label="Portfolio"
          title="Featured Projects"
          subtitle="Faster static previews with direct links to live websites"
        />

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
          {categories.map((cat) => {
            const isActive = activeFilter === cat;
            const meta = categoryMeta[cat];
            const count = cat === "All" ? projects.length : projects.filter((project) => project.category === cat).length;

            return (
              <motion.button
                key={cat}
                onClick={() => {
                  setCurrentSlide(0);
                  setActiveFilter(cat);
                }}
                whileHover={{ y: -1, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
                style={{
                  background: isActive ? meta.color : "rgba(255,255,255,0.04)",
                  color: isActive ? "#0a0a0a" : "#9a9a9a",
                  border: isActive ? `1px solid ${meta.color}` : "1px solid rgba(255,255,255,0.08)",
                  boxShadow: isActive ? `0 8px 22px ${meta.bg}` : "none",
                }}
              >
                {cat}
                <span
                  style={{
                    background: isActive ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.08)",
                    color: isActive ? "#0a0a0a" : "#666",
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "1px 7px",
                    borderRadius: "999px",
                  }}
                >
                  {count}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(10,10,10,0.72)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#d4a853",
            }}
            aria-label="Previous project slide"
          >
            <FiChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={goNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(10,10,10,0.72)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#d4a853",
            }}
            aria-label="Next project slide"
          >
            <FiChevronRight size={16} />
          </button>

          <div
            className="absolute top-0 left-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to right, rgba(10,10,10,0.92), transparent)" }}
          />
          <div
            className="absolute top-0 right-0 bottom-0 w-10 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to left, rgba(10,10,10,0.92), transparent)" }}
          />

          <motion.div
            key={activeFilter}
            ref={viewportRef}
            className="overflow-hidden px-5 sm:px-6 md:px-8"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              overflowY: "hidden",
            }}
          >
            <div
              className="grid"
              style={{
                gridAutoFlow: "column",
                gridAutoColumns: `calc((100% - ${(cardsPerView - 1) * CAROUSEL_GAP}px) / ${cardsPerView})`,
                gap: `${CAROUSEL_GAP}px`,
              }}
            >
              {filtered.map((project, index) => (
                <div key={project.id}>
                  <ProjectCard project={project} index={index} />
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <p className="text-[#5a5a5a] text-xs sm:text-sm">
            Showing {filtered.length} of {projects.length} projects
          </p>
          <p className="text-[#3e3e3e] text-[11px] sm:text-xs">
            Normal card carousel restored with autoplay and direct website links.
          </p>
        </div>
      </div>
    </section>
  );
}
