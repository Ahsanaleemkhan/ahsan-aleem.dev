"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useForm } from "react-hook-form";
import { FiMail, FiPhone, FiMapPin, FiGlobe, FiSend, FiGithub, FiLinkedin } from "react-icons/fi";
import { SiUpwork } from "react-icons/si";
import { personalInfo, socialLinks } from "@/lib/data";
import { SectionHeading } from "@/components/SectionWrapper";
import { staggerContainer, fadeInLeft, fadeInRight } from "@/lib/animations";

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const contactItems = [
  { icon: FiMail, label: "Email", value: personalInfo.email, href: `mailto:${personalInfo.email}` },
  { icon: FiPhone, label: "Phone", value: personalInfo.phone, href: `tel:${personalInfo.phone}` },
  {
    icon: FiMapPin,
    label: "Location",
    value: personalInfo.location,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(personalInfo.location)}`,
  },
  {
    icon: FiGlobe,
    label: "Website",
    value: personalInfo.website.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""),
    href: personalInfo.website,
  },
];

function getSocialIcon(label: string, href: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("github")) return FiGithub;
  if (normalized.includes("linkedin")) return FiLinkedin;
  if (normalized.includes("upwork")) return SiUpwork;
  if (normalized.includes("mail") || href.startsWith("mailto:")) return FiMail;
  return FiGlobe;
}

export default function Contact() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    // In production, connect to email service
    await new Promise((r) => setTimeout(r, 1000));
    console.log("Form data:", data);
    setSubmitted(true);
    reset();
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section
      id="contact"
      className="section-padding"
      ref={ref}
      style={{
        background: "radial-gradient(ellipse 70% 40% at 50% 0%, rgba(212,168,83,0.05), transparent)",
      }}
    >
      <div className="container-custom">
        <SectionHeading
          label="Get In Touch"
          title="Let's Work Together"
          subtitle="Have a project in mind? Let's build something great together."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-start">
          {/* Left — Contact Info */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            <motion.p variants={fadeInLeft} className="text-[#888] leading-relaxed mb-8">
              I&apos;m always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Drop me a message and I&apos;ll get back to you within 24 hours.
            </motion.p>

            {/* Contact cards */}
            <div className="space-y-4 mb-8">
              {contactItems.map((item) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  variants={fadeInLeft}
                  className="flex items-center gap-4 p-4 rounded-xl group transition-all duration-300"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                  whileHover={{
                    borderColor: "rgba(212,168,83,0.25)",
                    background: "rgba(212,168,83,0.04)",
                    x: 4,
                  }}
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:bg-[#d4a853]/15"
                    style={{ background: "rgba(212,168,83,0.08)", border: "1px solid rgba(212,168,83,0.15)" }}>
                    <item.icon size={16} className="text-[#d4a853]" />
                  </div>
                  <div>
                    <p className="text-[#555] text-xs uppercase tracking-wider">{item.label}</p>
                    <p className="text-[#ccc] text-sm font-medium group-hover:text-white transition-colors">{item.value}</p>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Social links */}
            <motion.div variants={fadeInLeft} className="flex gap-3">
              {socialLinks.map(({ href, label }) => {
                const Icon = getSocialIcon(label, href);
                return (
                <motion.a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-[#666] hover:text-[#d4a853] transition-all duration-300"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                  whileHover={{ scale: 1.1, borderColor: "rgba(212,168,83,0.4)" }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icon size={16} />
                </motion.a>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right — Contact Form */}
          <motion.div
            variants={fadeInRight}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            <div className="p-5 sm:p-6 md:p-8 rounded-2xl"
              style={{ background: "rgba(14,14,14,0.8)", border: "1px solid rgba(255,255,255,0.06)" }}>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-[#d4a853]/15 flex items-center justify-center mx-auto mb-4"
                    style={{ border: "1px solid rgba(212,168,83,0.3)" }}>
                    <FiSend size={24} className="text-[#d4a853]" />
                  </div>
                  <h3 className="text-white font-bold text-xl mb-2">Message Sent!</h3>
                  <p className="text-[#888] text-sm">Thanks for reaching out. I&apos;ll get back to you within 24 hours.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <input
                        {...register("name", { required: "Name is required" })}
                        placeholder="Your Name"
                        className="input-field"
                        aria-label="Name"
                      />
                      {errors.name && (
                        <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
                      )}
                    </div>
                    <div>
                      <input
                        {...register("email", {
                          required: "Email is required",
                          pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
                        })}
                        placeholder="Your Email"
                        type="email"
                        className="input-field"
                        aria-label="Email"
                      />
                      {errors.email && (
                        <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <input
                      {...register("subject", { required: "Subject is required" })}
                      placeholder="Subject"
                      className="input-field"
                      aria-label="Subject"
                    />
                    {errors.subject && (
                      <p className="text-red-400 text-xs mt-1">{errors.subject.message}</p>
                    )}
                  </div>

                  <div>
                    <textarea
                      {...register("message", { required: "Message is required", minLength: { value: 20, message: "At least 20 characters" } })}
                      placeholder="Tell me about your project..."
                      rows={5}
                      className="input-field resize-none"
                      aria-label="Message"
                    />
                    {errors.message && (
                      <p className="text-red-400 text-xs mt-1">{errors.message.message}</p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#0a0a0a]/40 border-t-[#0a0a0a] rounded-full animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <FiSend size={16} />
                        <span>Send Message</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
