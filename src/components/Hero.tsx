"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, GraduationCap, Calendar } from "lucide-react";

const navItems = [
  { label: "ACADEMY", href: "/academy" },
  { label: "CREW", href: "/crew" },
  { label: "RENTALS", href: "/rentals" },
  { label: "PRODUCTIONS", href: "/productions" },
  { label: "CHOREOGRAPHY", href: "/events" },
];

const Hero = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const logoY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const logoOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  return (
    <section ref={heroRef} id="home" className="relative sm:min-h-[92vh] flex flex-col justify-center items-center overflow-hidden bg-[#04000b] text-white pt-24 pb-8 sm:pt-32 sm:pb-32">
      
      {/* Background Ambient Lights & Swirling Purple Smoke */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Symmetrical Glowing Purple Beams */}
        <div className="absolute top-0 left-4 sm:left-12 w-1 h-full bg-gradient-to-b from-transparent via-purple-500/70 to-transparent opacity-70 blur-[2px] shadow-[0_0_20px_#a855f7]" />
        <div className="absolute top-0 right-4 sm:right-12 w-1 h-full bg-gradient-to-b from-transparent via-purple-500/70 to-transparent opacity-70 blur-[2px] shadow-[0_0_20px_#a855f7]" />

        {/* Ambient Glows Positioned Seamlessly Behind Center Artwork */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[800px] h-[260px] sm:h-[500px] bg-purple-900/25 rounded-full blur-[70px] sm:blur-[150px] mix-blend-screen pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-[280px] sm:w-[500px] h-[280px] sm:h-[500px] bg-purple-950/40 rounded-full blur-[60px] sm:blur-[150px] pointer-events-none" />
        <div className="absolute -bottom-36 right-0 w-[280px] sm:w-[500px] h-[280px] sm:h-[500px] bg-purple-950/40 rounded-full blur-[60px] sm:blur-[150px] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04000b]/80 via-transparent to-[#04000b]" />
      </div>

      {/* Main Hero Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center">
        
        {/* --- MAIN HERO VISUAL ARTWORK (ENLARGED ORIGINAL EMBLEM) --- */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: logoY, opacity: logoOpacity }}
          className="w-full relative mb-7 sm:mb-16 flex justify-center items-center select-none"
        >
          {/* Soft ambient purple radial glow seamlessly behind logo */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[950px] h-[180px] sm:h-[420px] bg-gradient-to-r from-purple-600/25 via-fuchsia-500/20 to-purple-700/25 rounded-full blur-[60px] sm:blur-[150px] pointer-events-none" />

          {/* Prominent, enlarged original logo artwork */}
          <div className="relative w-full max-w-5xl sm:max-w-5xl lg:max-w-6xl flex justify-center items-center px-2">
            <Image 
              src="/images/riga-original-transparent.png" 
              alt="RIGA Dance Academy" 
              width={1024}
              height={390}
              sizes="(max-width: 640px) 95vw, (max-width: 1024px) 85vw, 1024px"
              className="w-full h-auto object-contain block mx-auto opacity-100 pointer-events-none"
              priority
            />
          </div>
        </motion.div>

        {/* --- CATEGORY NAVIGATION LINKS (ACADEMY | CREW | RENTALS | PRODUCTIONS | CHOREOGRAPHY) --- */}
        <motion.nav
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          aria-label="Category Navigation"
          className="relative hidden md:inline-flex flex-wrap items-center justify-center gap-y-3 mb-14 sm:mb-20 text-purple-200"
        >
          {navItems.map((item, index) => (
            <React.Fragment key={item.label}>
              {index > 0 && (
                <span className="h-3.5 w-[1.5px] bg-purple-500/40 shadow-[0_0_6px_rgba(168,85,247,0.6)] mx-3.5 sm:mx-6 hidden sm:inline-block pointer-events-none" />
              )}
              <Link
                href={item.href}
                className="group relative px-2 py-1 text-xs sm:text-sm font-extrabold tracking-[0.22em] text-purple-200/90 uppercase transition-all duration-300 hover:text-white"
              >
                <span className="relative z-10 drop-shadow-[0_0_8px_rgba(192,132,252,0.4)] group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.95)] group-hover:text-white transition-all">
                  {item.label}
                </span>
              </Link>
            </React.Fragment>
          ))}
        </motion.nav>

        {/* --- ACTION BUTTONS (LUXURY PAIR) --- */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-3.5 sm:gap-8 w-full max-w-xs sm:max-w-2xl"
        >
          {/* PRIMARY CTA: BOOK DANCE TROUPE */}
          <Link
            href="/events"
            className="group relative overflow-hidden inline-flex items-center justify-between px-5 py-3.5 sm:px-9 sm:py-4.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white transition-all duration-300 bg-gradient-to-r from-purple-700 via-[#9333ea] to-fuchsia-700 hover:from-purple-600 hover:via-purple-500 hover:to-fuchsia-600 shadow-[0_0_25px_rgba(168,85,247,0.45)] hover:shadow-[0_0_45px_rgba(168,85,247,0.8)] border border-purple-400/40 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
          >
            {/* Shimmer Light Sweep */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />

            <div className="relative z-10 flex items-center">
              <span className="p-1 sm:p-1.5 rounded-full bg-white/15 border border-white/25 mr-2.5 sm:mr-3 group-hover:scale-110 group-hover:bg-white/25 transition-all shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                <Calendar className="w-3.5 h-3.5 text-white" />
              </span>
              <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Book Dance Troupe</span>
            </div>

            <span className="relative z-10 p-1 sm:p-1.5 rounded-full bg-white/15 border border-white/25 ml-3 sm:ml-3.5 group-hover:translate-x-1 group-hover:bg-white/25 transition-all shadow-[0_0_10px_rgba(255,255,255,0.3)]">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </span>
          </Link>

          {/* SECONDARY CTA: JOIN ACADEMY CLASSES (REDIRECTS TO LAUNCHING SOON PAGE) */}
          <Link
            href="/academy"
            className="group relative inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:px-8 sm:py-4.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-purple-100 transition-all duration-300 bg-purple-950/70 hover:bg-purple-900/60 border border-purple-500/50 hover:border-purple-300/80 backdrop-blur-xl shadow-[0_0_20px_rgba(168,85,247,0.25)] hover:shadow-[0_0_35px_rgba(192,132,252,0.5)] hover:text-white hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
          >
            <span className="p-1 sm:p-1.5 rounded-full bg-purple-500/25 border border-purple-400/40 group-hover:scale-110 group-hover:bg-purple-500/40 group-hover:rotate-12 transition-all shadow-[0_0_10px_rgba(168,85,247,0.4)]">
              <GraduationCap className="w-3.5 h-3.5 text-fuchsia-300" />
            </span>
            <span>Join Academy Classes</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-800/70 border border-purple-400/30 text-[9px] sm:text-[10px] font-black text-fuchsia-300 tracking-wider">
              Soon
            </span>
          </Link>
        </motion.div>

      </div>

      {/* --- FLOOR LIGHT BEAM REFLECTION --- */}
      <div className="w-full max-w-5xl mt-6 sm:mt-24 px-4 relative flex flex-col items-center pointer-events-none">
        <div className="w-3/4 sm:w-1/2 h-[2px] bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent shadow-[0_0_30px_#c084fc,0_0_10px_#a855f7] rounded-full" />
        <div className="w-full h-8 sm:h-16 bg-gradient-to-t from-purple-600/20 via-fuchsia-500/5 to-transparent blur-xl -mt-4" />
      </div>

    </section>
  );
};

export default Hero;









