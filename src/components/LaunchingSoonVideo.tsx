"use client";

import { useRef, useState } from "react";
import { Maximize2, Pause, Play, Sparkles, Volume2, VolumeX } from "lucide-react";

interface LaunchingSoonVideoProps {
  label?: string;
}

export default function LaunchingSoonVideo({
  label = "RIGA Stage & Studio Preview",
}: LaunchingSoonVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  return (
    <div className="w-fit max-w-full mx-auto rounded-3xl overflow-hidden border border-purple-500/45 bg-[#07020e] shadow-[0_0_45px_rgba(168,85,247,0.32)] relative group mb-8">
      <div className="relative flex items-center justify-center bg-[#07020e]">
        <video
          ref={videoRef}
          src="/videos/riga-preview.mp4"
          poster="/images/og-preview.png"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onClick={togglePlay}
          className="w-auto max-w-full h-auto max-h-[72vh] cursor-pointer block"
        />

        {/* Subtle Top/Bottom Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07020e]/80 via-transparent to-[#07020e]/40 pointer-events-none" />

        {/* Top-Left Preview Badge */}
        <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-purple-400/40 text-[10px] font-extrabold uppercase tracking-widest text-purple-200 pointer-events-none">
          <Sparkles className="w-3 h-3 text-fuchsia-400" />
          <span>{label}</span>
        </div>

        {/* Bottom-Right Interactive Controls */}
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="p-2 rounded-full bg-black/70 hover:bg-purple-800/90 text-white border border-purple-400/40 backdrop-blur-md transition-all cursor-pointer"
            aria-label={isPlaying ? "Pause video" : "Play video"}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="p-2 rounded-full bg-black/70 hover:bg-purple-800/90 text-white border border-purple-400/40 backdrop-blur-md transition-all cursor-pointer"
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-fuchsia-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="p-2 rounded-full bg-black/70 hover:bg-purple-800/90 text-white border border-purple-400/40 backdrop-blur-md transition-all cursor-pointer"
            aria-label="Fullscreen"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
