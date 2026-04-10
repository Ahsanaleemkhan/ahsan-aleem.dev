"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useMotionValueEvent } from "framer-motion";
import Image from "next/image";
import { FiCalendar, FiCheckCircle } from "react-icons/fi";
import { experience } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(-1);

  // Track scroll progress through the timeline container
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.85", "end 0.35"],
  });

  // Spring-smoothed for the animated line fill
  const lineProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 20,
    restDelta: 0.001,
  });

  // Update active dot index as scroll progresses
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Each item activates at equal intervals through the scroll range
    const index = Math.floor(latest * (experience.length + 0.5)) - 0;
    setActiveDot(Math.min(Math.max(index - 0, 0), experience.length - 1));
    if (latest < 0.05) setActiveDot(-1);
  });

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="section-padding"
      style={{
        background:
          "radial-gradient(ellipse 60% 40% at 50% 100%, rgba(212,168,83,0.04), transparent)",
      }}
    >
      <div className="container-custom">
        <SectionHeading
          label="Work History"
          title="Experience"
          subtitle="Building impactful products across agencies and startups"
        />

        <div className="relative max-w-3xl mx-auto" ref={timelineRef}>
          {/* ── Static gray background line ── */}
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{ left: "16px", background: "rgba(255,255,255,0.07)" }}
          />

          {/* ── Animated gold fill line ── */}
          <motion.div
            className="absolute top-0 w-px origin-top"
            style={{
              left: "16px",
              height: "100%",
              scaleY: lineProgress,
              background: "linear-gradient(to bottom, #d4a853 0%, rgba(212,168,83,0.4) 80%, transparent 100%)",
              boxShadow: "0 0 6px rgba(212,168,83,0.4)",
            }}
          />

          <div className="space-y-10">
            {experience.map((job, index) => {
              const isActive = activeDot >= index;
              const isCurrent = index === 0;

              return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, x: -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative pl-12 sm:pl-16"
                >
                  {/* ── Timeline dot ── */}
                  <div
                    className="absolute top-5"
                    style={{ left: "16px", transform: "translateX(-50%)" }}
                  >
                    {/* Ripple ring when active */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{ background: "rgba(212,168,83,0.2)" }}
                        animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}

                    <motion.div
                      className="w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center relative z-10"
                      animate={{
                        background: isActive ? "#d4a853" : "#111",
                        borderColor: isActive ? "#d4a853" : "#333",
                        boxShadow: isActive
                          ? "0 0 16px rgba(212,168,83,0.7), 0 0 32px rgba(212,168,83,0.3)"
                          : "none",
                        scale: isActive ? 1.1 : 1,
                      }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      style={{ border: "2px solid" }}
                    >
                      {isCurrent && isActive && (
                        <motion.span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: "#0a0a0a" }}
                          animate={{ scale: [1, 1.3, 1] }}
                          transition={{ duration: 1.2, repeat: Infinity }}
                        />
                      )}
                    </motion.div>
                  </div>

                  {/* ── Job card ── */}
                  <motion.div
                    className="rounded-2xl p-5 sm:p-6 md:p-7 relative overflow-hidden"
                    animate={{
                      borderColor: isActive
                        ? "rgba(212,168,83,0.2)"
                        : "rgba(255,255,255,0.05)",
                      background: isActive
                        ? "rgba(20,20,20,0.7)"
                        : "rgba(14,14,14,0.7)",
                    }}
                    transition={{ duration: 0.4 }}
                    style={{
                      backdropFilter: "blur(12px)",
                      border: "1px solid",
                    }}
                    whileHover={{
                      y: -3,
                      boxShadow: "0 16px 48px rgba(212,168,83,0.08)",
                    }}
                  >
                    {/* Active card glow */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 pointer-events-none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                          background:
                            "radial-gradient(circle at top left, rgba(212,168,83,0.07), transparent 60%)",
                        }}
                      />
                    )}

                    <div className="flex items-start gap-4">
                      {/* Company logo */}
                      <div
                        className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden flex items-center justify-center"
                        style={{
                          border: "1px solid rgba(255,255,255,0.08)",
                          background:
                            "linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))",
                        }}
                      >
                        <Image
                          src={job.logo}
                          alt={job.company}
                          width={56}
                          height={56}
                          quality={100}
                          sizes="56px"
                          className="object-contain w-full h-full p-1.5"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                          <div>
                            <h3 className="text-white font-bold text-base sm:text-lg leading-tight">
                              {job.position}
                            </h3>
                            <motion.p
                              className="text-sm font-medium"
                              animate={{ color: isActive ? "#d4a853" : "#888" }}
                              transition={{ duration: 0.3 }}
                            >
                              {job.company}
                            </motion.p>
                          </div>
                          {job.current && (
                            <span
                              className="text-[10px] font-semibold px-2.5 py-1 rounded-full tracking-wider uppercase"
                              style={{
                                background: "rgba(212,168,83,0.12)",
                                color: "#d4a853",
                                border: "1px solid rgba(212,168,83,0.3)",
                              }}
                            >
                              Current
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[#555] text-xs mb-4">
                          <FiCalendar size={11} />
                          <span>{job.period}</span>
                        </div>

                        <ul className="space-y-2">
                          {job.highlights.map((point, pi) => (
                            <motion.li
                              key={pi}
                              className="flex items-start gap-2.5 text-sm"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ delay: pi * 0.07 + 0.2 }}
                              animate={{ color: isActive ? "#999" : "#666" }}
                            >
                              <FiCheckCircle
                                size={13}
                                className="mt-0.5 shrink-0"
                                style={{ color: isActive ? "rgba(212,168,83,0.8)" : "#333" }}
                              />
                              <span>{point}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
