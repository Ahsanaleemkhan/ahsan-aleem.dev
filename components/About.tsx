"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { FiDownload, FiCode, FiUsers, FiBriefcase } from "react-icons/fi";
import { stats, personalInfo } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";
import { fadeInLeft, fadeInRight, staggerContainer, fadeInUp } from "@/lib/animations";

const statIcons = [FiCode, FiBriefcase, FiUsers];

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1800;
    const step = (target / duration) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref} className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#d4a853]">
      {count}{suffix}
    </span>
  );
}

export default function About() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  return (
    <section id="about" className="section-padding" ref={sectionRef}>
      <div className="container-custom">
        <SectionHeading
          label="About Me"
          title="Crafting Digital Excellence"
          subtitle="Passionate developer turning complex ideas into elegant solutions"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center mb-12 sm:mb-20">
          {/* Image side */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="relative flex justify-center"
          >
            <div className="relative w-[220px] h-[300px] sm:w-[280px] sm:h-[360px] md:w-[340px] md:h-[440px]">
              {/* Decorative corner */}
              <div
                className="absolute -top-4 -left-4 w-24 h-24 border-t-2 border-l-2 border-[#d4a853] rounded-tl-2xl opacity-60"
              />
              <div
                className="absolute -bottom-4 -right-4 w-24 h-24 border-b-2 border-r-2 border-[#d4a853] rounded-br-2xl opacity-60"
              />

              {/* Image */}
              <div className="relative w-full h-full rounded-2xl overflow-hidden"
                style={{ border: "1px solid rgba(212,168,83,0.15)" }}>
                <Image
                  src="/images/developer-image.png"
                  alt="Ahsan Aleem"
                  fill
                  className="object-cover object-top"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, rgba(10,10,10,0.6) 0%, transparent 50%)",
                  }}
                />
              </div>

              {/* Location badge */}
              <motion.div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 glass px-4 py-2 rounded-full flex items-center gap-2 whitespace-nowrap"
                style={{ border: "1px solid rgba(212,168,83,0.2)" }}
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.6 }}
              >
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[#aaa] text-sm">Lahore, Pakistan</span>
              </motion.div>
            </div>
          </motion.div>

          {/* Text side */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            <motion.h3
              variants={fadeInRight}
              className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-4"
            >
              I build things for the{" "}
              <span className="gradient-text">web</span>
            </motion.h3>

            <motion.p variants={fadeInRight} className="text-[#888] leading-relaxed mb-4">
              {personalInfo.bio}
            </motion.p>

            <motion.p variants={fadeInRight} className="text-[#666] leading-relaxed mb-8 text-sm">
              With expertise spanning WordPress theme development, Shopify customization, and full MERN stack applications, I bring a unique combination of technical depth and business understanding to every project.
            </motion.p>

            {/* Highlight list */}
            <motion.ul variants={staggerContainer} className="space-y-3 mb-8">
              {[
                "Custom WordPress & Shopify theme development from scratch",
                "MERN Stack applications with real-time features",
                "E-commerce solutions with payment integrations",
                "API development and third-party integrations",
              ].map((item) => (
                <motion.li
                  key={item}
                  variants={fadeInUp}
                  className="flex items-start gap-3 text-[#aaa] text-sm"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-[#d4a853]/10 border border-[#d4a853]/30 flex items-center justify-center flex-shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4a853]" />
                  </span>
                  {item}
                </motion.li>
              ))}
            </motion.ul>

            {/* Download CV */}
            <motion.div variants={fadeInUp}>
              <motion.a
                href="/images/Ahsan-Aleem-Resume.pdf"
                download
                className="btn-primary inline-flex"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                <FiDownload size={16} />
                <span>Download Resume</span>
              </motion.a>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats — each triggers independently when it enters viewport */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {stats.map((stat, i) => {
            const Icon = statIcons[i];
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.65, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="glass rounded-2xl p-6 sm:p-8 text-center card-hover relative overflow-hidden group"
                style={{ border: "1px solid rgba(255,255,255,0.05)" }}
              >
                {/* Background glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: "radial-gradient(circle at center, rgba(212,168,83,0.05), transparent 70%)" }} />

                <div className="w-12 h-12 rounded-xl bg-[#d4a853]/10 flex items-center justify-center mx-auto mb-4"
                  style={{ border: "1px solid rgba(212,168,83,0.2)" }}>
                  <Icon size={22} className="text-[#d4a853]" />
                </div>
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                <p className="text-[#888] text-sm mt-2 font-medium">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
