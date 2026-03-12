"use client";

import { motion } from "framer-motion";
import { FiGithub, FiLinkedin, FiMail, FiArrowUp } from "react-icons/fi";
import { SiUpwork } from "react-icons/si";
import { navLinks, personalInfo } from "@/lib/data";

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const socials = [
    { icon: FiGithub, href: "https://github.com/Ahsanaleemkhan", label: "GitHub" },
    { icon: FiLinkedin, href: "https://www.linkedin.com/in/ahsan-aleem-dev", label: "LinkedIn" },
    {
      icon: SiUpwork,
      href: "https://www.upwork.com/freelancers/~01a8a3230908761fe4?mp_source=share",
      label: "Upwork",
    },
    { icon: FiMail, href: `mailto:${personalInfo.email}`, label: "Email" },
  ];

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
                <span className="text-xs font-bold text-[#d4a853]">AA</span>
              </div>
              <span className="text-white font-bold">Ahsan Aleem</span>
            </div>
            <p className="text-[#555] text-sm leading-relaxed max-w-xs mb-4">
              Senior Full Stack Developer building pixel-perfect digital experiences.
            </p>
            <div className="flex gap-3 flex-wrap">
              {socials.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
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
              ))}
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
            © {new Date().getFullYear()} Ahsan Aleem. Crafted with ❤️ in Lahore, Pakistan.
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
