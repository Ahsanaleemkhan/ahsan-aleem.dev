"use client";

import { motion } from "framer-motion";
import { FiArrowUp, FiGithub, FiGlobe, FiLinkedin, FiMail } from "react-icons/fi";
import { SiUpwork } from "react-icons/si";
import { navLinks, personalInfo, socialLinks } from "@/lib/data";

function getSocialIcon(label: string, href: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("github")) return FiGithub;
  if (normalized.includes("linkedin")) return FiLinkedin;
  if (normalized.includes("upwork")) return SiUpwork;
  if (normalized.includes("mail") || href.startsWith("mailto:")) return FiMail;
  return FiGlobe;
}

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const initials = personalInfo.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <footer
      className="border-t"
      style={{ borderColor: "rgba(255,255,255,0.06)", background: "#080808" }}
    >
      <div className="container-custom py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ border: "1px solid rgba(212,168,83,0.5)" }}
              >
                <span className="text-xs font-bold text-[#d4a853]">{initials || "AA"}</span>
              </div>
              <span className="text-white font-bold">{personalInfo.name}</span>
            </div>
            <p className="text-[#555] text-sm leading-relaxed max-w-xs mb-4">
              {personalInfo.title} building pixel-perfect digital experiences.
            </p>
            <div className="flex gap-3 flex-wrap">
              {socialLinks.map(({ href, label }) => {
                const Icon = getSocialIcon(label, href);
                return (
                <motion.a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#555] transition-all duration-300"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                  whileHover={{
                    scale: 1.15,
                    color: "#d4a853",
                    borderColor: "rgba(212,168,83,0.35)",
                    boxShadow: "0 0 12px rgba(212,168,83,0.15)",
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icon size={14} />
                </motion.a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wider uppercase">
              Navigation
            </h4>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() =>
                      document
                        .getElementById(link.href.replace("#", ""))
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="text-[#555] text-sm transition-colors duration-300 hover:text-[#d4a853]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wider uppercase">
              Contact
            </h4>
            <div className="space-y-2 text-sm text-[#555]">
              <p>{personalInfo.email}</p>
              <p>{personalInfo.phone}</p>
              <p>{personalInfo.location}</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <p className="text-[#444] text-xs">
            © {new Date().getFullYear()} {personalInfo.name}. Crafted with care in {personalInfo.location}.
          </p>

          <motion.button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-[#555] text-xs hover:text-[#d4a853] transition-colors duration-300 group"
            whileHover={{ y: -2 }}
          >
            <span>Back to top</span>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300"
              style={{ border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <FiArrowUp size={12} />
            </div>
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
