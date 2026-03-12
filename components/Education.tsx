"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { FiBook, FiCalendar, FiAward } from "react-icons/fi";
import { SectionHeading } from "@/components/SectionWrapper";

const educationData = [
  {
    degree: "Bachelor of Business & IT",
    institution: "IBIT — University of Punjab",
    duration: "4 Years",
    logo: "/images/ibit.png",
    tagline: "Government University · Lahore",
    note: "Business + IT degree bridging technical solutions with business objectives — enabling deeper understanding of client needs.",
    highlights: [
      { icon: FiAward, text: "Business Strategy" },
      { icon: FiAward, text: "Information Systems" },
      { icon: FiAward, text: "Digital Marketing" },
      { icon: FiAward, text: "Software Engineering" },
    ],
    accentColor: "#d4a853",
    hasLogo: true,
  },
  {
    degree: "Full Stack Developer Course",
    institution: "PNY Trainings",
    duration: "1 Year",
    logo: "/images/Pnylogo.png",
    tagline: "Where Success Begins",
    note: "Intensive one-year full stack program covering modern web tech, frameworks, and industry best practices at Pakistan's leading IT institute.",
    highlights: [
      { icon: FiAward, text: "MERN Stack Development" },
      { icon: FiAward, text: "WordPress & Shopify" },
      { icon: FiAward, text: "React.js & Next.js" },
      { icon: FiAward, text: "Database Design & APIs" },
    ],
    accentColor: "#3b82f6",
    hasLogo: true,
  },
  {
    degree: "Frontend Masters Subscription",
    institution: "Frontend Masters",
    duration: "6 Months",
    logo: "/images/frontend-masters.png",
    tagline: "Expert-Led Online Courses",
    note: "Completed advanced courses on React, TypeScript, CSS, performance, and modern frontend architecture taught by industry-leading engineers.",
    highlights: [
      { icon: FiAward, text: "Advanced React Patterns" },
      { icon: FiAward, text: "TypeScript Deep Dive" },
      { icon: FiAward, text: "CSS & Design Systems" },
      { icon: FiAward, text: "Web Performance" },
    ],
    accentColor: "#e8432d",
    hasLogo: true,
  },
];

export default function Education() {
  return (
    <section
      id="education"
      className="section-padding"
      style={{
        background: "radial-gradient(ellipse 50% 30% at 50% 0%, rgba(212,168,83,0.04), transparent)",
      }}
    >
      <div className="container-custom">
        <SectionHeading label="Background" title="Education & Training" />

        {/* Horizontal grid — 2 cards side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
          {educationData.map((edu, index) => (
            <motion.div
              key={edu.institution}
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.65, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4, boxShadow: `0 24px 60px ${edu.accentColor}12` }}
              className="relative rounded-2xl overflow-hidden flex flex-col"
              style={{
                background: "rgba(14,14,14,0.85)",
                border: `1px solid ${edu.accentColor}20`,
                backdropFilter: "blur(12px)",
                transition: "box-shadow 0.3s ease",
              }}
            >
              {/* Top accent line */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${edu.accentColor}, transparent)`,
                }}
              />

              {/* Subtle corner glow */}
              <div
                className="absolute top-0 right-0 w-40 h-40 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at top right, ${edu.accentColor}12, transparent 70%)`,
                }}
              />

              <div className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 relative flex-1">
                {/* Logo / Icon row */}
                <div className="flex items-center gap-4">
                  {edu.hasLogo ? (
                    <div
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center p-1 sm:p-1.5"
                      style={{
                        background: "#fff",
                        border: `1px solid ${edu.accentColor}25`,
                        boxShadow: `0 4px 16px ${edu.accentColor}20`,
                      }}
                    >
                      <Image
                        src={edu.logo!}
                        alt={edu.institution}
                        width={52}
                        height={52}
                        className="object-contain w-full h-full"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl flex-shrink-0 flex items-center justify-center"
                      style={{
                        background: `${edu.accentColor}10`,
                        border: `1px solid ${edu.accentColor}25`,
                      }}
                    >
                      <FiBook size={26} style={{ color: edu.accentColor }} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-[#555] text-[10px] uppercase tracking-widest">{edu.tagline}</p>
                    <p className="font-bold text-sm mt-0.5" style={{ color: edu.accentColor }}>
                      {edu.institution}
                    </p>
                    <div
                      className="flex items-center gap-1 mt-1 text-[#555] text-[11px]"
                    >
                      <FiCalendar size={10} />
                      <span>{edu.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Degree title */}
                <div>
                  <h3 className="text-white font-bold text-base leading-tight mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-[#777] text-xs leading-relaxed">{edu.note}</p>
                </div>

                {/* Highlights */}
                <div className="grid grid-cols-2 gap-2 mt-auto">
                  {edu.highlights.map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-2 text-[#666] text-xs">
                      <Icon size={11} style={{ color: `${edu.accentColor}80`, flexShrink: 0 }} />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
