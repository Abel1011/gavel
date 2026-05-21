"use client";

import { useState, useEffect } from "react";
import { formatTimeRemaining } from "@/lib/utils";

export function CountdownTimer({ endTime }: { endTime: Date }) {
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  useEffect(() => {
    setTimeLeft(formatTimeRemaining(endTime));
    const interval = setInterval(() => {
      setTimeLeft(formatTimeRemaining(endTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  if (!timeLeft) return <span className="text-sm font-mono text-[var(--color-text-secondary)]">--:--</span>;

  return (
    <span className="text-sm font-mono text-[var(--color-text-secondary)]">{timeLeft}</span>
  );
}
