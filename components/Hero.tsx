"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { FiArrowDown, FiGithub, FiGlobe, FiLinkedin, FiMail } from "react-icons/fi";
import { SiUpwork } from "react-icons/si";
import { hero, personalInfo, socialLinks, stats } from "@/lib/data";
import { heroTextReveal, staggerContainer, fadeInUp, fadeIn } from "@/lib/animations";

function TypewriterText({ roles }: { roles: string[] }) {
  const [currentRole, setCurrentRole] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (roles.length === 0) return;
    const fullText = roles[currentRole];

    if (!isDeleting) {
      if (displayText.length < fullText.length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayText(fullText.slice(0, displayText.length + 1));
        }, 80);
      } else {
        timeoutRef.current = setTimeout(() => setIsDeleting(true), 2000);
      }
    } else {
      if (displayText.length > 0) {
        timeoutRef.current = setTimeout(() => {
          setDisplayText(displayText.slice(0, -1));
        }, 45);
      } else {
        setIsDeleting(false);
        setCurrentRole((prev) => (prev + 1) % roles.length);
      }
    }

    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [displayText, isDeleting, currentRole, roles]);

  return (
    <span className="text-[#d4a853]">
      {displayText}
      <span className="animate-pulse">|</span>
    </span>
  );
}

interface ParticleDef {
  width: number; height: number; background: string;
  left: string; top: string; duration: number; delay: number;
}

// Floating particles — generated client-side only to avoid hydration mismatch
function Particles() {
  const [particles, setParticles] = useState<ParticleDef[]>([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: 20 }, (_, i) => ({
        width: Math.random() * 3 + 1,
        height: Math.random() * 3 + 1,
        background: i % 3 === 0 ? "#d4a853" : "rgba(255,255,255,0.3)",
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: 3 + Math.random() * 4,
        delay: Math.random() * 3,
      }))
    );
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{ width: p.width, height: p.height, background: p.background, left: p.left, top: p.top }}
          animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3], scale: [1, 1.5, 1] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

export default function Hero() {
  const yearsStat = stats.find((item) => /year/i.test(item.label));
  const projectsStat = stats.find((item) => /project/i.test(item.label));

  const scrollToProjects = () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };
  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(212,168,83,0.08) 0%, transparent 60%), #0a0a0a",
      }}
    >
      <Particles />

      {/* Grid lines background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(212,168,83,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,168,83,1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="container-custom w-full pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left — Text Content */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="order-2 lg:order-1"
          >
            {/* Badge */}
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
              style={{
                background: "rgba(212,168,83,0.08)",
                border: "1px solid rgba(212,168,83,0.2)",
              }}
            >
              <span className="w-2 h-2 rounded-full bg-[#d4a853] animate-pulse" />
              <span className="text-[#d4a853] text-xs tracking-widest uppercase font-medium">
                {hero.availabilityText}
              </span>
            </motion.div>

            {/* Main headline */}
            <div className="overflow-hidden mb-2">
              <motion.h1
                variants={heroTextReveal}
                className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05]"
              >
                {hero.headlineTop}
              </motion.h1>
            </div>
            <div className="overflow-hidden mb-4">
              <motion.h1
                variants={heroTextReveal}
                className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.05] gradient-text"
              >
                {hero.headlineAccent}
              </motion.h1>
            </div>

            {/* Typewriter */}
            <motion.div variants={fadeInUp} className="h-8 sm:h-10 mb-4 sm:mb-6 flex items-center">
              <span className="text-[#aaa] text-base sm:text-lg md:text-xl font-light">
                I&apos;m a{" "}
                <TypewriterText roles={hero.roles} />
              </span>
            </motion.div>

            {/* Tagline */}
            <motion.p
              variants={fadeInUp}
              className="text-[#666] text-sm sm:text-base leading-relaxed max-w-lg mb-6 sm:mb-8"
            >
              {hero.description}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 sm:gap-4 mb-8 sm:mb-10">
              <motion.button
                onClick={scrollToProjects}
                className="btn-primary"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                <span>View Projects</span>
              </motion.button>
              <motion.button
                onClick={scrollToContact}
                className="btn-outline"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                <span>Contact Me</span>
              </motion.button>
            </motion.div>

            {/* Social Links */}
            <motion.div variants={fadeInUp} className="flex items-center gap-3 sm:gap-5 flex-wrap">
              {socialLinks.map(({ href, label }) => {
                const normalized = label.toLowerCase();
                const Icon = normalized.includes("github")
                  ? FiGithub
                  : normalized.includes("linkedin")
                    ? FiLinkedin
                    : normalized.includes("upwork")
                      ? SiUpwork
                      : normalized.includes("mail") || href.startsWith("mailto:")
                        ? FiMail
                        : FiGlobe;

                return (
                <motion.a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-[#666] hover:text-[#d4a853] transition-all duration-300"
                  style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                  whileHover={{
                    scale: 1.15,
                    borderColor: "rgba(212,168,83,0.4)",
                    backgroundColor: "rgba(212,168,83,0.06)",
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icon size={18} />
                </motion.a>
                );
              })}

              <div className="h-px w-12 bg-[#222] hidden sm:block" />
              <span className="text-[#444] text-xs tracking-widest uppercase hidden sm:block">Let&apos;s connect</span>
            </motion.div>
          </motion.div>

          {/* Right — Profile Image */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="order-1 lg:order-2 flex items-center justify-center"
          >
            <div className="relative">
              {/* Glow ring */}
              <motion.div
                className="absolute -inset-4 rounded-full"
                style={{
                  background: "conic-gradient(from 0deg, #d4a853, transparent, #d4a853)",
                  opacity: 0.15,
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />

              {/* Outer ring */}
              <motion.div
                className="absolute -inset-2 rounded-full border border-[#d4a853]/20"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Image container */}
              <motion.div
                className="relative w-[200px] h-[200px] sm:w-[260px] sm:h-[260px] md:w-[320px] md:h-[320px] rounded-full overflow-hidden"
                style={{
                  border: "2px solid rgba(212,168,83,0.3)",
                  boxShadow: "0 0 60px rgba(212,168,83,0.15), 0 0 120px rgba(212,168,83,0.05)",
                }}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Image
                  src="/images/developer-image.png"
                  alt={personalInfo.name}
                  fill
                  className="object-cover object-top"
                  priority
                />
                {/* Inner glow overlay */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: "radial-gradient(circle at 30% 30%, rgba(212,168,83,0.05), transparent 60%)",
                  }}
                />
              </motion.div>

              {/* Floating badge — Experience */}
              <motion.div
                className="absolute -bottom-2 -right-2 sm:-right-4 glass px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                style={{ border: "1px solid rgba(212,168,83,0.2)" }}
              >
                <p className="text-[#d4a853] text-lg sm:text-xl font-bold">
                  {yearsStat ? `${yearsStat.value}${yearsStat.suffix}` : "3+"}
                </p>
                <p className="text-[#888] text-[10px] sm:text-xs">{yearsStat?.label ?? "Years Exp."}</p>
              </motion.div>

              {/* Floating badge — Projects */}
              <motion.div
                className="absolute -top-2 -left-2 sm:-left-6 glass px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                style={{ border: "1px solid rgba(212,168,83,0.2)" }}
              >
                <p className="text-[#d4a853] text-lg sm:text-xl font-bold">
                  {projectsStat ? `${projectsStat.value}${projectsStat.suffix}` : "50+"}
                </p>
                <p className="text-[#888] text-[10px] sm:text-xs">{projectsStat?.label ?? "Projects"}</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.6 }}
        onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
      >
        <span className="text-[#444] text-xs tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-[#d4a853]"
        >
          <FiArrowDown size={16} />
        </motion.div>
      </motion.div>
    </section>
  );
}
