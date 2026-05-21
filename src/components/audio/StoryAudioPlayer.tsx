"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

interface StoryAudioPlayerProps {
  src: string;
  title?: string;
  subtitle?: string;
  voiceName?: string;
  autoPlay?: boolean;
  accentColor?: "gold" | "electric";
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function StoryAudioPlayer({
  src,
  title,
  subtitle,
  voiceName,
  autoPlay = false,
  accentColor = "gold",
}: StoryAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const animFrameRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);

  const accentVar =
    accentColor === "gold" ? "var(--color-gold)" : "var(--color-electric)";

  const updateProgress = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      setCurrentTime(audio.currentTime);
      animFrameRef.current = requestAnimationFrame(updateProgress);
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    function onLoadedMetadata() {
      setDuration(audio!.duration);
      setIsLoaded(true);
    }

    function onPlay() {
      setIsPlaying(true);
      animFrameRef.current = requestAnimationFrame(updateProgress);
    }

    function onPause() {
      setIsPlaying(false);
      cancelAnimationFrame(animFrameRef.current);
      setCurrentTime(audio!.currentTime);
    }

    function onEnded() {
      setIsPlaying(false);
      cancelAnimationFrame(animFrameRef.current);
      setCurrentTime(0);
    }

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    if (audio.readyState >= 1) {
      onLoadedMetadata();
    }

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [updateProgress]);

  useEffect(() => {
    if (autoPlay && isLoaded && !hasAutoPlayed && audioRef.current) {
      setHasAutoPlayed(true);
      audioRef.current.play().catch(() => {
        // Browser blocked autoplay — user will click manually
      });
    }
  }, [autoPlay, isLoaded, hasAutoPlayed]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    const bar = progressRef.current;
    if (!audio || !bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/60 backdrop-blur-sm overflow-hidden">
      {/* Hidden native audio */}
      <audio ref={audioRef} preload="auto" src={src} />

      {/* Header */}
      {(title || voiceName) && (
        <div className="px-5 pt-4 pb-0 flex items-center justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <p className="text-sm font-medium truncate">{title}</p>
            )}
            {subtitle && (
              <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {voiceName && (
            <span
              className="shrink-0 text-[9px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full border"
              style={{
                color: accentVar,
                borderColor: `color-mix(in srgb, ${accentVar} 25%, transparent)`,
                backgroundColor: `color-mix(in srgb, ${accentVar} 8%, transparent)`,
              }}
            >
              {voiceName}
            </span>
          )}
        </div>
      )}

      {/* Player controls */}
      <div className="px-5 py-4 flex items-center gap-4">
        {/* Play/Pause */}
        <button
          onClick={togglePlay}
          className="relative shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 group"
          style={{
            background: isPlaying
              ? `color-mix(in srgb, ${accentVar} 15%, transparent)`
              : `color-mix(in srgb, ${accentVar} 10%, transparent)`,
            border: `1px solid color-mix(in srgb, ${accentVar} 25%, transparent)`,
          }}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" style={{ color: accentVar }} />
          ) : (
            <Play className="w-4 h-4 ml-0.5" style={{ color: accentVar }} />
          )}
          {isPlaying && (
            <span
              className="absolute inset-0 rounded-full animate-ping opacity-20"
              style={{ backgroundColor: accentVar }}
            />
          )}
        </button>

        {/* Progress bar */}
        <div className="flex-1 min-w-0 space-y-2">
          <div
            ref={progressRef}
            onClick={handleSeek}
            className="relative h-5 flex items-center cursor-pointer group/bar"
          >
            {/* Track background */}
            <div className="absolute left-0 right-0 h-[3px] rounded-full bg-white/10" />
            {/* Filled track */}
            <div
              className="absolute left-0 h-[3px] rounded-full transition-[width] duration-100"
              style={{
                width: `${progress}%`,
                backgroundColor: accentVar,
              }}
            />
            {/* Thumb circle */}
            <div
              className="absolute w-3.5 h-3.5 rounded-full shadow-lg -translate-x-1/2 transition-[left] duration-100 border-2"
              style={{
                left: `${progress}%`,
                backgroundColor: accentVar,
                borderColor: "var(--color-surface)",
                boxShadow: `0 0 6px color-mix(in srgb, ${accentVar} 50%, transparent)`,
              }}
            />
          </div>

          {/* Time labels */}
          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--color-text-muted)]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume */}
        <button
          onClick={toggleMute}
          className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" style={{ color: accentVar }} />
          )}
        </button>
      </div>
    </div>
  );
}
