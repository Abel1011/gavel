"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gavel, Radio, Sparkles, Menu, X } from "lucide-react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/auctions", label: "Live Auctions" },
    { href: "/sell", label: "Sell" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "py-2"
          : "py-4"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div
          className={`relative rounded-2xl px-5 md:px-7 py-3 flex items-center justify-between transition-all duration-500 ${
            scrolled
              ? "bg-[var(--color-surface)]/80 backdrop-blur-xl border border-[var(--color-border)] shadow-[0_8px_40px_rgba(0,0,0,0.4),0_0_1px_rgba(201,165,92,0.1)]"
              : "bg-transparent border border-transparent"
          }`}
        >
          {/* Subtle bottom glow when scrolled */}
          {scrolled && (
            <div className="absolute -bottom-px left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-[var(--color-gold)]/30 to-transparent" />
          )}

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group relative">
            <div className="relative">
              {/* Glow ring on hover */}
              <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-[var(--color-gold)]/0 to-[var(--color-gold)]/0 group-hover:from-[var(--color-gold)]/20 group-hover:to-[var(--color-gold-dark)]/20 blur-sm transition-all duration-500" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] flex items-center justify-center overflow-hidden">
                <Gavel className="w-4 h-4 text-[var(--color-surface)] relative z-10 group-hover:scale-110 group-hover:rotate-[-8deg] transition-transform duration-300" />
                {/* Shine sweep on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-display font-semibold text-gradient-gold tracking-wide leading-none">
                Gavel
              </span>
              <span className="text-[8px] uppercase tracking-[0.3em] text-[var(--color-text-muted)] leading-none mt-0.5 hidden sm:block">
                AI Auctions
              </span>
            </div>
          </Link>

          {/* Center nav links - desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 text-[13px] tracking-wide rounded-lg transition-all duration-300 group ${
                    isActive
                      ? "text-[var(--color-gold)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {link.label}
                  {/* Active / hover indicator */}
                  <span
                    className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-px transition-all duration-300 bg-[var(--color-gold)] ${
                      isActive ? "w-4" : "w-0 group-hover:w-4"
                    }`}
                  />
                  {/* Hover background */}
                  <span className="absolute inset-0 rounded-lg bg-[var(--color-gold)]/0 group-hover:bg-[var(--color-gold)]/[0.04] transition-colors duration-300" />
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-red)]/[0.08] border border-[var(--color-accent-red)]/20">
              <div className="relative flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-red)]" />
                <div className="absolute w-1.5 h-1.5 rounded-full bg-[var(--color-accent-red)] animate-ping" />
              </div>
              <span className="text-[10px] text-[var(--color-accent-red)] font-medium tracking-wide">
                1 LIVE
              </span>
            </div>

            {/* CTA button - desktop */}
            <Link
              href="/sell"
              className="hidden md:inline-flex items-center gap-2 btn-gold text-[12px] px-5 py-2.5 rounded-xl tracking-wide group"
            >
              <Sparkles className="w-3 h-3 group-hover:rotate-12 transition-transform duration-300" />
              <span>Start Selling</span>
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-gold)]/[0.05] transition-all"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            mobileOpen ? "max-h-64 opacity-100 mt-2" : "max-h-0 opacity-0"
          }`}
        >
          <div className="rounded-2xl bg-[var(--color-surface)]/90 backdrop-blur-xl border border-[var(--color-border)] p-4 space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-3 rounded-xl text-sm transition-all ${
                    isActive
                      ? "text-[var(--color-gold)] bg-[var(--color-gold)]/[0.05]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-gold)]/[0.03]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/sell"
              className="block mt-2 btn-gold text-sm px-4 py-3 rounded-xl text-center"
            >
              Start Selling
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
