"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { technicalSkills, tools } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";

// Each skill bar self-triggers with whileInView
function SkillBar({ skill, index }: { skill: { name: string; level: number }; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -30 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-2"
    >
      <div className="flex justify-between items-center">
        <span className="text-[#ccc] text-sm font-medium">{skill.name}</span>
        <motion.span
          className="text-[#d4a853] text-xs font-bold tabular-nums"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3 + index * 0.07 }}
        >
          {skill.level}%
        </motion.span>
      </div>

      {/* Track */}
      <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: "#111" }}>
        {/* Background shimmer */}
        <div className="absolute inset-0" style={{ background: "rgba(255,255,255,0.03)" }} />
        {/* Animated fill */}
        <motion.div
          className="h-full rounded-full relative"
          style={{
            background: `linear-gradient(90deg, #b8923e 0%, #d4a853 50%, #e8c07a 100%)`,
            boxShadow: "0 0 10px rgba(212,168,83,0.5)",
          }}
          initial={{ width: 0 }}
          animate={isInView ? { width: `${skill.level}%` } : { width: 0 }}
          transition={{
            duration: 1.3,
            delay: 0.25 + index * 0.07,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          {/* Glowing tip */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
            style={{
              background: "#e8c07a",
              boxShadow: "0 0 8px 2px rgba(212,168,83,0.8)",
            }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-60px" });

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section-padding"
      style={{
        background: "radial-gradient(ellipse 60% 40% at 50% 100%, rgba(212,168,83,0.04), transparent)",
      }}
    >
      <div className="container-custom">
        <SectionHeading
          label="Expertise"
          title="Skills & Technologies"
          subtitle="My technical toolkit built over 3+ years of professional experience"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-start">
          {/* Skill Bars */}
          <div className="space-y-5">
            <motion.h3
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5 }}
              className="text-white font-semibold text-lg mb-6 flex items-center gap-3"
            >
              <motion.span
                className="h-px bg-[#d4a853]"
                initial={{ width: 0 }}
                animate={isInView ? { width: 24 } : {}}
                transition={{ duration: 0.5, delay: 0.2 }}
              />
              Technical Proficiency
            </motion.h3>
            {technicalSkills.map((skill, i) => (
              <SkillBar key={skill.name} skill={skill} index={i} />
            ))}
          </div>

          {/* Tools grid */}
          <div>
            <motion.h3
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-white font-semibold text-lg mb-6 flex items-center gap-3"
            >
              <motion.span
                className="h-px bg-[#d4a853]"
                initial={{ width: 0 }}
                animate={isInView ? { width: 24 } : {}}
                transition={{ duration: 0.5, delay: 0.3 }}
              />
              Tools & Technologies
            </motion.h3>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
              {tools.map((tool, i) => (
                <motion.div
                  key={tool}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10px" }}
                  transition={{ duration: 0.4, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{
                    borderColor: "rgba(212,168,83,0.3)",
                    background: "rgba(212,168,83,0.05)",
                    y: -2,
                  }}
                  className="group flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3.5 rounded-xl cursor-default"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    transition: "all 0.25s",
                  }}
                >
                  <motion.div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: "#d4a853" }}
                    whileHover={{ boxShadow: "0 0 8px rgba(212,168,83,0.9)" }}
                  />
                  <span
                    className="text-sm group-hover:text-[#ccc] transition-colors duration-300"
                    style={{ color: "#777" }}
                  >
                    {tool}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Info card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-6 p-5 rounded-xl"
              style={{
                background: "rgba(212,168,83,0.04)",
                border: "1px solid rgba(212,168,83,0.12)",
              }}
            >
              <p className="text-[#888] text-sm leading-relaxed">
                <span className="text-[#d4a853] font-semibold">Always learning.</span>{" "}
                Currently exploring AI integration, automation workflows, and advanced Next.js patterns
                to deliver cutting-edge solutions.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
