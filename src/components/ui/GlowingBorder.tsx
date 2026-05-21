"use client";

import { type ReactNode } from "react";

interface GlowingBorderProps {
  children: ReactNode;
  className?: string;
  borderRadius?: string;
}

export function GlowingBorder({
  children,
  className = "",
  borderRadius = "1.5rem",
}: GlowingBorderProps) {
  return (
    <div
      className={`relative group ${className}`}
      style={{ borderRadius }}
    >
      {/* Animated border */}
      <div
        className="absolute -inset-[1px] rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 60%, rgba(201,165,92,0.4) 80%, rgba(201,165,92,0.7) 90%, rgba(201,165,92,0.4) 100%, transparent)",
          animation: "rotate-border 4s linear infinite",
        }}
      />
      {/* Inner content */}
      <div className="relative rounded-[inherit] overflow-hidden">
        {children}
      </div>
    </div>
  );
}
