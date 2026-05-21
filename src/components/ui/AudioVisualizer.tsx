"use client";

import { useEffect, useRef } from "react";

export function AudioVisualizer({ isActive = true }: { isActive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    const bars = 64;
    const barWidth = canvas.width / bars;

    const frequencies = Array.from({ length: bars }, () => Math.random());

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < bars; i++) {
        if (isActive) {
          frequencies[i] += (Math.random() - 0.5) * 0.15;
          frequencies[i] = Math.max(0.05, Math.min(1, frequencies[i]));
        } else {
          frequencies[i] *= 0.95;
        }

        const height = frequencies[i] * canvas.height * 0.8;
        const x = i * barWidth;
        const y = (canvas.height - height) / 2;

        const gradient = ctx.createLinearGradient(x, y + height, x, y);
        gradient.addColorStop(0, "rgba(201, 165, 92, 0.1)");
        gradient.addColorStop(0.5, "rgba(201, 165, 92, 0.6)");
        gradient.addColorStop(1, "rgba(232, 213, 163, 0.9)");

        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, height, 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationId);
  }, [isActive]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={60}
      className="w-full h-12 opacity-80"
    />
  );
}
