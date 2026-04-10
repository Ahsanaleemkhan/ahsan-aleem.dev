"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { products, Product, ProductCategory } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiX, FiCheckCircle, FiTag } from "react-icons/fi";

const tabs: ProductCategory[] = [
  "All",
  "WordPress Plugins",
  "Shopify Apps",
  "Custom Software",
  "N8N Workflows",
];

const tabMeta: Record<string, { color: string; bg: string }> = {
  All: { color: "#d4a853", bg: "rgba(212,168,83,0.1)" },
  "WordPress Plugins": { color: "#21759b", bg: "rgba(33,117,155,0.1)" },
  "Shopify Apps": { color: "#96bf48", bg: "rgba(150,191,72,0.1)" },
  "Custom Software": { color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
  "N8N Workflows": { color: "#ea580c", bg: "rgba(234,88,12,0.1)" },
};

const statusStyle: Record<string, { color: string }> = {
  Live: { color: "#22c55e" },
  Beta: { color: "#f59e0b" },
  "Coming Soon": { color: "#6b7280" },
};

const CAROUSEL_GAP = 20;
const AUTOPLAY_MS = 3000;

// ── Modal ──────────────────────────────────────────────────────
function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const meta = tabMeta[product.category];
  const s = statusStyle[product.status];

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-9999 flex items-center justify-center p-3 sm:p-4 cursor-pointer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.88)", backdropFilter: "blur(10px)" }}
      />

      <motion.div
        className="relative w-full max-w-lg rounded-2xl overflow-hidden cursor-default"
        style={{
          background: "#0e0e0e",
          border: `1px solid ${meta.color}25`,
          boxShadow: `0 40px 100px ${meta.color}15, 0 0 0 1px rgba(255,255,255,0.03)`,
        }}
        initial={{ scale: 0.9, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent bar */}
        <div
          className="h-0.75 w-full"
          style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
        />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#555] hover:text-white transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <FiX size={14} />
        </button>

        <div className="p-5 sm:p-7">
          {/* Header */}
          <div className="flex items-start gap-4 mb-5">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0"
              style={{ background: meta.bg, border: `1px solid ${meta.color}25` }}
            >
              {product.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] uppercase tracking-widest font-medium" style={{ color: meta.color }}>
                  {product.category}
                </span>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full tracking-wider uppercase"
                  style={{
                    background: `${s.color}18`,
                    color: s.color,
                    border: `1px solid ${s.color}40`,
                  }}
                >
                  {product.status}
                </span>
              </div>
              <h2 className="text-white font-bold text-xl leading-tight">{product.name}</h2>
              <p className="text-[#555] text-sm mt-1">{product.tagline}</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-[#666] text-sm leading-relaxed mb-6">{product.description}</p>

          {/* Features */}
          <div className="mb-6">
            <h4 className="text-white text-xs font-semibold mb-3 flex items-center gap-2 uppercase tracking-widest">
              <span className="h-px flex-1" style={{ background: `${meta.color}30` }} />
              Key Features
              <span className="h-px flex-1" style={{ background: `${meta.color}30` }} />
            </h4>
            <ul className="space-y-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-[#888]">
                  <FiCheckCircle
                    size={13}
                    className="mt-0.5 shrink-0"
                    style={{ color: `${meta.color}cc` }}
                  />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech stack */}
          <div>
            <h4
              className="text-[#444] text-[10px] uppercase tracking-widest mb-2.5 flex items-center gap-1.5"
            >
              <FiTag size={10} />
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-lg"
                  style={{
                    background: meta.bg,
                    color: meta.color,
                    border: `1px solid ${meta.color}25`,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Card ───────────────────────────────────────────────────────
function ProductCard({ product, index, onClick }: { product: Product; index: number; onClick: () => void }) {
  const meta = tabMeta[product.category];
  const s = statusStyle[product.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -5, boxShadow: `0 24px 60px ${meta.color}22` }}
      onClick={onClick}
      className="relative rounded-2xl overflow-hidden flex flex-col h-full cursor-pointer group"
      style={{
        background: "rgba(14,14,14,0.9)",
        border: `1px solid ${meta.color}20`,
        backdropFilter: "blur(12px)",
        transition: "box-shadow 0.3s ease, border-color 0.3s ease",
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-60 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
      />
      {/* Corner glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${meta.color}10, transparent 70%)` }}
      />

      <div className="p-6 flex flex-col gap-4 flex-1 relative">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: meta.bg, border: `1px solid ${meta.color}25` }}
          >
            {product.emoji}
          </div>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full tracking-wider uppercase mt-1 shrink-0"
            style={{
              background: `${s.color}18`,
              color: s.color,
              border: `1px solid ${s.color}40`,
            }}
          >
            {product.status}
          </span>
        </div>

        {/* Category */}
        <p className="text-[10px] uppercase tracking-widest font-medium" style={{ color: meta.color }}>
          {product.category}
        </p>

        {/* Name + tagline */}
        <div>
          <h3 className="text-white font-bold text-base leading-tight mb-1 group-hover:text-gold-light transition-colors duration-200">
            {product.name}
          </h3>
          <p className="text-[#555] text-xs leading-relaxed">{product.tagline}</p>
        </div>

        {/* Top 3 features */}
        <ul className="space-y-1.5 mt-auto">
          {product.features.slice(0, 3).map((f) => (
            <li key={f} className="flex items-start gap-2 text-[#555] text-xs">
              <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.color }} />
              {f}
            </li>
          ))}
        </ul>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-md"
              style={{
                background: "rgba(255,255,255,0.04)",
                color: "#444",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Click hint */}
        <p
          className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center"
          style={{ color: meta.color }}
        >
          Click to view details →
        </p>
      </div>
    </motion.div>
  );
}

// ── Main section ───────────────────────────────────────────────
export default function Products() {
  const [activeTab, setActiveTab] = useState<ProductCategory>("All");
  const [selected, setSelected] = useState<Product | null>(null);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);

  const filtered =
    activeTab === "All" ? products : products.filter((p) => p.category === activeTab);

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
  }, [activeTab, cardsPerView, scrollToSlide]);

  useEffect(() => {
    if (isPaused || maxSlide === 0 || selected) return;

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
  }, [cardsPerView, isPaused, maxSlide, selected]);

  return (
    <>
      <section
        id="products"
        className="section-padding relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% -5%, rgba(212,168,83,0.08), transparent 70%)",
        }}
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div
            className="absolute top-10 left-[8%] w-56 h-56 rounded-full"
            style={{
              background: "rgba(59,130,246,0.08)",
              filter: "blur(60px)",
            }}
          />
          <div
            className="absolute bottom-8 right-[10%] w-64 h-64 rounded-full"
            style={{
              background: "rgba(234,88,12,0.08)",
              filter: "blur(72px)",
            }}
          />
        </div>

        <div className="container-custom relative z-10">
          <SectionHeading
            label="My Products"
            title="What I've Built"
            subtitle="Explore by category and open any card for full details"
          />

          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-10">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              const meta = tabMeta[tab];
              const count = tab === "All" ? products.length : products.filter((p) => p.category === tab).length;

              return (
                <motion.button
                  key={tab}
                  onClick={() => {
                    setCurrentSlide(0);
                    setActiveTab(tab);
                  }}
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium"
                  style={{
                    background: isActive ? meta.color : "rgba(255,255,255,0.04)",
                    color: isActive ? "#0a0a0a" : "#888",
                    border: isActive ? `1px solid ${meta.color}` : "1px solid rgba(255,255,255,0.08)",
                    boxShadow: isActive ? `0 6px 24px ${meta.bg}` : "none",
                    transition: "all 0.2s",
                  }}
                >
                  {tab}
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
              aria-label="Previous product slide"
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
              aria-label="Next product slide"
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
              key={activeTab}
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
                {filtered.map((product, index) => (
                  <div key={product.id}>
                    <ProductCard
                      product={product}
                      index={index}
                      onClick={() => setSelected(product)}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-[#555] text-xs sm:text-sm">
              Showing {filtered.length} of {products.length} products
            </p>
            <Link href="/products">
              <motion.span
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-1.5 rounded-full cursor-pointer w-fit"
                style={{
                  background: "rgba(212,168,83,0.08)",
                  border: "1px solid rgba(212,168,83,0.25)",
                  color: "#d4a853",
                }}
              >
                View All
                <FiArrowRight size={11} />
              </motion.span>
            </Link>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <ProductModal product={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
