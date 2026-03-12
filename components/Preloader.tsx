"use client";

import { motion, AnimatePresence } from "framer-motion";

interface PreloaderProps {
  isLoading: boolean;
}

export default function Preloader({ isLoading }: PreloaderProps) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: "easeInOut" } }}
          style={{
            position: "fixed",
            inset: 0,
            background: "#0a0a0a",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "28px" }}>
            {/* Logo with spinning ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: "relative" }}
            >
              {/* Outer spinning ring */}
              <motion.div
                style={{
                  position: "absolute",
                  inset: "-10px",
                  borderRadius: "20px",
                  border: "1.5px solid transparent",
                  borderTopColor: "#d4a853",
                  borderRightColor: "rgba(212,168,83,0.3)",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Inner box */}
              <div style={{
                width: "72px",
                height: "72px",
                borderRadius: "16px",
                border: "2px solid #d4a853",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 40px rgba(212,168,83,0.3), 0 0 80px rgba(212,168,83,0.1)",
              }}>
                <span style={{ color: "#d4a853", fontWeight: 800, fontSize: "22px", letterSpacing: "0.05em" }}>
                  AA
                </span>
              </div>
            </motion.div>

            {/* Name */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              style={{ textAlign: "center" }}
            >
              <p style={{ color: "#d4a853", fontSize: "12px", letterSpacing: "0.35em", textTransform: "uppercase", fontWeight: 600, margin: 0 }}>
                Ahsan Aleem
              </p>
              <p style={{ color: "#444", fontSize: "11px", letterSpacing: "0.2em", marginTop: "4px" }}>
                Full Stack Developer
              </p>
            </motion.div>

            {/* Progress bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ width: "160px", height: "1px", background: "#1a1a1a", borderRadius: "2px", overflow: "hidden" }}
            >
              <motion.div
                style={{ height: "100%", background: "linear-gradient(90deg, #d4a853, #e8c07a)", borderRadius: "2px" }}
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ delay: 0.5, duration: 1.7, ease: [0.25, 0.46, 0.45, 0.94] }}
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
