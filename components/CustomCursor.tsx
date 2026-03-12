"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const followerX = useMotionValue(-100);
  const followerY = useMotionValue(-100);

  const springConfig = { damping: 28, stiffness: 300, mass: 0.5 };
  const followerSpringX = useSpring(cursorX, springConfig);
  const followerSpringY = useSpring(cursorY, springConfig);

  const isMobile = useRef(false);

  useEffect(() => {
    isMobile.current = window.matchMedia("(max-width: 768px)").matches ||
      "ontouchstart" in window;
    if (isMobile.current) return;

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      followerX.set(e.clientX);
      followerY.set(e.clientY);
    };

    window.addEventListener("mousemove", moveCursor);
    return () => window.removeEventListener("mousemove", moveCursor);
  }, [cursorX, cursorY, followerX, followerY]);

  if (typeof window !== "undefined" &&
    (window.matchMedia("(max-width: 768px)").matches || "ontouchstart" in window)) {
    return null;
  }

  return (
    <>
      <motion.div
        className="custom-cursor"
        style={{ left: cursorX, top: cursorY }}
      />
      <motion.div
        className="custom-cursor-follower"
        style={{ left: followerSpringX, top: followerSpringY }}
      />
    </>
  );
}
