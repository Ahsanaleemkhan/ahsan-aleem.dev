"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { products, Product, ProductCategory } from "@/lib/data";
import {
  FiArrowLeft,
  FiX,
  FiCheckCircle,
  FiTag,
} from "react-icons/fi";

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

const statusStyle: Record<string, { label: string; color: string }> = {
  Live: { label: "Live", color: "#22c55e" },
  Beta: { label: "Beta", color: "#f59e0b" },
  "Coming Soon": { label: "Coming Soon", color: "#6b7280" },
};

function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const meta = tabMeta[product.category];
  const s = statusStyle[product.status];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 cursor-pointer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }} />

      <motion.div
        className="relative w-full max-w-xl rounded-2xl overflow-hidden cursor-default"
        style={{
          background: "#0e0e0e",
          border: `1px solid ${meta.color}25`,
          boxShadow: `0 40px 100px ${meta.color}15, 0 0 0 1px rgba(255,255,255,0.03)`,
        }}
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent line */}
        <div
          className="h-[3px] w-full"
          style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
        />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#555] hover:text-white transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <FiX size={15} />
        </button>

        <div className="p-7">
          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{ background: meta.bg, border: `1px solid ${meta.color}25` }}
            >
              {product.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span
                  className="text-[10px] uppercase tracking-widest font-medium"
                  style={{ color: meta.color }}
                >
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
                  {s.label}
                </span>
              </div>
              <h2 className="text-white font-bold text-xl leading-tight">{product.name}</h2>
              <p className="text-[#666] text-sm mt-1">{product.tagline}</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-[#777] text-sm leading-relaxed mb-6">{product.description}</p>

          {/* Features */}
          <div className="mb-6">
            <h4 className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
              <span className="h-px flex-1" style={{ background: `${meta.color}30` }} />
              Key Features
              <span className="h-px flex-1" style={{ background: `${meta.color}30` }} />
            </h4>
            <ul className="space-y-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-[#888]">
                  <FiCheckCircle
                    size={13}
                    className="mt-0.5 flex-shrink-0"
                    style={{ color: `${meta.color}cc` }}
                  />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech tags */}
          <div>
            <h4 className="text-[#444] text-xs uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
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

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState<ProductCategory>("All");
  const [selected, setSelected] = useState<Product | null>(null);

  const filtered =
    activeTab === "All" ? products : products.filter((p) => p.category === activeTab);

  return (
    <div
      className="min-h-screen"
      style={{ background: "#0a0a0a", fontFamily: "var(--font-sans, sans-serif)" }}
    >
      {/* Noise overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Header */}
      <div
        className="sticky top-0 z-30"
        style={{
          background: "rgba(10,10,10,0.85)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/#products">
            <motion.span
              whileHover={{ x: -3 }}
              className="flex items-center gap-2 text-sm text-[#666] hover:text-[#d4a853] transition-colors duration-200"
            >
              <FiArrowLeft size={14} />
              Back to Portfolio
            </motion.span>
          </Link>
          <span className="text-[#333] text-xs">Ahsan Aleem · Products</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <p
            className="text-xs uppercase tracking-[4px] font-medium mb-3"
            style={{ color: "#d4a853" }}
          >
            My Products
          </p>
          <h1 className="text-white font-bold text-4xl md:text-5xl mb-4">
            What I&apos;ve Built
          </h1>
          <p className="text-[#555] text-sm max-w-xl mx-auto leading-relaxed">
            A collection of WordPress plugins, Shopify apps, custom software, and automation
            workflows crafted to solve real business problems.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            const meta = tabMeta[tab];
            const count =
              tab === "All" ? products.length : products.filter((p) => p.category === tab).length;
            return (
              <motion.button
                key={tab}
                onClick={() => setActiveTab(tab)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
                style={{
                  background: isActive ? meta.color : "rgba(255,255,255,0.04)",
                  color: isActive ? "#0a0a0a" : "#888",
                  border: isActive ? `1px solid ${meta.color}` : "1px solid rgba(255,255,255,0.08)",
                  boxShadow: isActive ? `0 4px 20px ${meta.color}50` : "none",
                  transition: "all 0.25s",
                }}
              >
                {tab}
                <span
                  style={{
                    background: isActive ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.08)",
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

        {/* Products grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {filtered.map((product, i) => {
              const meta = tabMeta[product.category];
              const s = statusStyle[product.status];
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -5, boxShadow: `0 24px 60px ${meta.color}18` }}
                  onClick={() => setSelected(product)}
                  className="relative rounded-2xl overflow-hidden flex flex-col cursor-pointer group"
                  style={{
                    background: "rgba(14,14,14,0.9)",
                    border: `1px solid ${meta.color}18`,
                    backdropFilter: "blur(12px)",
                    transition: "box-shadow 0.3s ease, border-color 0.3s ease",
                  }}
                >
                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
                  />

                  <div className="p-6 flex flex-col gap-4 flex-1">
                    {/* Header row */}
                    <div className="flex items-start justify-between">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ background: meta.bg, border: `1px solid ${meta.color}25` }}
                      >
                        {product.emoji}
                      </div>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full tracking-wider uppercase mt-1"
                        style={{
                          background: `${s.color}18`,
                          color: s.color,
                          border: `1px solid ${s.color}40`,
                        }}
                      >
                        {s.label}
                      </span>
                    </div>

                    <p className="text-[10px] uppercase tracking-widest" style={{ color: meta.color }}>
                      {product.category}
                    </p>

                    <div>
                      <h3 className="text-white font-bold text-base leading-tight mb-1 group-hover:text-[#e8c07a] transition-colors duration-200">
                        {product.name}
                      </h3>
                      <p className="text-[#555] text-xs leading-relaxed">{product.tagline}</p>
                    </div>

                    <ul className="space-y-1.5 mt-auto">
                      {product.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-start gap-2 text-[#444] text-xs">
                          <span
                            className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: meta.color }}
                          />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-md"
                          style={{
                            background: "rgba(255,255,255,0.03)",
                            color: "#444",
                            border: "1px solid rgba(255,255,255,0.05)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Click hint */}
                    <div
                      className="flex items-center gap-1.5 text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{ color: meta.color }}
                    >
                      <span>View details</span>
                      <FiArrowLeft size={11} style={{ transform: "rotate(180deg)" }} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Count */}
        <p className="text-center text-[#2a2a2a] text-xs mt-8">
          Showing {filtered.length} of {products.length} products
        </p>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selected && (
          <ProductModal product={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
