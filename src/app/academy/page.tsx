"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Flame, MessageCircle, Music, Phone, Sparkles } from "lucide-react";
import LaunchingSoonVideo from "@/components/LaunchingSoonVideo";

const FACEBOOK_URL = "https://www.facebook.com/share/1ENqZhw4yo/?mibextid=wwXIfr";

export default function AcademyComingSoonPage() {
  const whatsappHref =
    "https://wa.me/94763401285?text=" +
    encodeURIComponent(
      "Hello RIGA Dance Troupe and Academy! I'd love to be notified as soon as Academy classes and enrollments open."
    );

  return (
    <main className="min-h-screen bg-[#07020e] text-white relative overflow-hidden flex flex-col justify-center py-28 px-4 sm:px-6 lg:px-8">
      {/* Ambient Stage Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[340px] sm:w-[820px] h-[320px] bg-purple-700/25 rounded-full blur-[110px] sm:blur-[170px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-64 h-64 bg-fuchsia-600/15 rounded-full blur-[110px] pointer-events-none" />

      <div className="max-w-3xl mx-auto w-full relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-200 text-xs font-black tracking-[0.22em] uppercase mb-6 shadow-[0_0_20px_rgba(168,85,247,0.35)] backdrop-blur-md"
        >
          <Flame className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>Academy Doors Opening Soon</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-6xl font-black uppercase tracking-tight mb-5 leading-[1.08]"
        >
          The Stage Is{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-fuchsia-400 to-purple-500 drop-shadow-[0_0_25px_rgba(192,132,252,0.45)]">
            Warming Up!
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="text-purple-200/80 text-base sm:text-lg font-light leading-relaxed max-w-2xl mx-auto mb-10"
        >
          Our RIGA Dance Academy classes &amp; student portal are currently in rehearsal mode.
          We&apos;re lacing up, tuning the beats, and preparing our Battaramulla studio for the upcoming intake — stay tuned!
        </motion.p>

        {/* Highlight Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-gradient-to-b from-[#14082b]/95 via-[#100624]/95 to-[#0b031a]/95 border border-purple-500/40 p-6 sm:p-10 shadow-[0_0_50px_rgba(168,85,247,0.28)] backdrop-blur-xl mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-purple-950/90 border border-purple-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <Music className="w-5 h-5 text-fuchsia-400" />
            </div>
            <div className="w-11 h-11 rounded-2xl bg-purple-950/90 border border-purple-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <Sparkles className="w-5 h-5 text-purple-300" />
            </div>
          </div>

          <h2 className="text-lg sm:text-xl font-extrabold uppercase tracking-wide text-white mb-2">
            Want First Dibs When Admissions Open?
          </h2>
          <p className="text-sm text-purple-200/70 font-light max-w-lg mx-auto mb-7">
            Drop us a quick message on WhatsApp to join the priority list — or book the{" "}
            <span className="text-white font-semibold">RIGA Dance Troupe</span> for your upcoming event right now.
          </p>

          <LaunchingSoonVideo label="RIGA Academy & Troupe Preview" />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-white font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(16,185,129,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Notify Me on WhatsApp</span>
            </a>

            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1877F2] to-purple-700 hover:from-[#166fe5] hover:to-fuchsia-600 text-white font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(24,119,242,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
              </svg>
              <span>View Facebook Page</span>
            </a>

            <Link
              href="/events"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-800 hover:from-purple-600 hover:to-fuchsia-500 text-white font-extrabold text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(168,85,247,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all border border-purple-300/40"
            >
              <span>Book Dance Troupe</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-purple-900/50">
            <a
              href="tel:+94763401285"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-950/70 border border-purple-700/50 hover:border-purple-400 text-purple-200 hover:text-white text-xs font-bold tracking-wider transition-all whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>+94 76 340 1285</span>
            </a>
            <a
              href="tel:+94762857503"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-950/70 border border-purple-700/50 hover:border-purple-400 text-purple-200 hover:text-white text-xs font-bold tracking-wider transition-all whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>+94 76 285 7503</span>
            </a>
          </div>
        </motion.div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-purple-300/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </main>
  );
}
