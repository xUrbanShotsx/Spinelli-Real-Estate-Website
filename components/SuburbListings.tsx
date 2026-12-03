"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { Suburb } from "@/lib/types";


function Dropdown({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const isActive = value !== options[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-4 py-2 text-[12px] tracking-wide transition-all"
        style={{
          fontFamily: "var(--font-sans)",
          backgroundColor: isActive ? "#000000" : "transparent",
          color: isActive ? "#ffffff" : "#7a7265",
          border: isActive ? "1px solid #000000" : "1px solid #DAD7CE",
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}
      >
        {isActive ? value : label}
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          style={{ width: "10px", height: "10px", flexShrink: 0, transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 min-w-full"
          style={{ backgroundColor: "#ffffff", border: "1px solid #DAD7CE", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
          {options.map((opt) => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              className="block w-full text-left px-4 py-2.5 text-[12px] transition-colors hover:bg-[#FBF9F3]"
              style={{ fontFamily: "var(--font-sans)", color: opt === value ? "#000000" : "#7a7265", fontWeight: opt === value ? 500 : 400, letterSpacing: "0.02em", borderBottom: "1px solid #F0EDE7" }}>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Suburb icons (unique SVG per suburb) ─────────────────── */
const suburbIcons: Record<string, React.ReactNode> = {
  "wollongong": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* City skyline */}
      <rect x="6" y="28" width="8" height="20" /><rect x="16" y="20" width="8" height="28" /><rect x="26" y="14" width="10" height="34" /><rect x="38" y="22" width="7" height="26" /><rect x="47" y="30" width="5" height="18" />
      <line x1="4" y1="48" x2="52" y2="48" />
    </svg>
  ),
  "kiama": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Blowhole spray + cliff */}
      <path d="M28 42 Q28 30 28 22" /><path d="M28 22 Q22 14 18 8" /><path d="M28 22 Q34 14 38 8" /><path d="M28 22 Q28 10 28 6" />
      <path d="M4 48 Q14 40 28 42 Q42 40 52 48" />
    </svg>
  ),
  "shellharbour": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Anchor */}
      <circle cx="28" cy="14" r="5" /><line x1="28" y1="19" x2="28" y2="46" /><line x1="14" y1="26" x2="42" y2="26" />
      <path d="M14 26 Q10 40 20 44" /><path d="M42 26 Q46 40 36 44" />
    </svg>
  ),
  "gerringong": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Lighthouse */}
      <rect x="23" y="18" width="10" height="28" /><polygon points="23,18 28,8 33,18" /><rect x="20" y="46" width="16" height="4" />
      <line x1="33" y1="22" x2="46" y2="16" /><line x1="33" y1="26" x2="48" y2="24" />
      <path d="M4 48 Q16 44 28 46 Q40 44 52 48" />
    </svg>
  ),
  "austinmer": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Waves + sun */}
      <circle cx="28" cy="16" r="8" /><line x1="28" y1="4" x2="28" y2="6" /><line x1="28" y1="26" x2="28" y2="28" /><line x1="16" y1="16" x2="14" y2="16" /><line x1="40" y1="16" x2="42" y2="16" /><line x1="19.5" y1="7.5" x2="18" y2="6" /><line x1="36.5" y1="7.5" x2="38" y2="6" /><line x1="19.5" y1="24.5" x2="18" y2="26" /><line x1="36.5" y1="24.5" x2="38" y2="26" />
      <path d="M4 36 Q10 32 16 36 Q22 40 28 36 Q34 32 40 36 Q46 40 52 36" />
      <path d="M4 44 Q10 40 16 44 Q22 48 28 44 Q34 40 40 44 Q46 48 52 44" />
    </svg>
  ),
  "dapto": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Train */}
      <rect x="8" y="20" width="40" height="20" rx="4" /><rect x="14" y="26" width="8" height="8" rx="1" /><rect x="34" y="26" width="8" height="8" rx="1" />
      <circle cx="16" cy="44" r="4" /><circle cx="40" cy="44" r="4" />
      <line x1="8" y1="40" x2="4" y2="44" /><line x1="48" y1="40" x2="52" y2="44" />
      <line x1="4" y1="44" x2="52" y2="44" />
    </svg>
  ),
  "figtree": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Fig leaf */}
      <path d="M28 48 Q28 36 28 28 Q16 20 14 10 Q22 8 28 16 Q34 8 42 10 Q40 20 28 28" />
      <path d="M28 28 Q22 34 18 42" /><path d="M28 28 Q34 34 38 42" />
    </svg>
  ),
  "jamberoo": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Mountain peaks */}
      <path d="M4 48 L18 20 L28 34 L38 14 L52 48 Z" />
      <path d="M4 48 L52 48" />
      <path d="M22 34 L28 28" />
    </svg>
  ),
  "berry": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Heritage arch / Georgian building */}
      <rect x="6" y="24" width="44" height="24" /><path d="M6 24 Q6 10 28 10 Q50 10 50 24" />
      <rect x="22" y="32" width="12" height="16" /><rect x="12" y="30" width="8" height="8" /><rect x="36" y="30" width="8" height="8" />
      <line x1="4" y1="48" x2="52" y2="48" />
    </svg>
  ),
  "nowra": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Bridge arch over river */}
      <path d="M4 36 Q28 14 52 36" /><line x1="4" y1="36" x2="52" y2="36" />
      <line x1="14" y1="36" x2="14" y2="28" /><line x1="22" y1="36" x2="22" y2="22" /><line x1="34" y1="36" x2="34" y2="22" /><line x1="42" y1="36" x2="42" y2="28" />
      <path d="M4 44 Q14 40 22 44 Q32 48 40 44 Q48 40 52 44" />
    </svg>
  ),
  "lake-illawarra": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Lake ripples */}
      <ellipse cx="28" cy="30" rx="22" ry="12" />
      <ellipse cx="28" cy="30" rx="14" ry="7" />
      <ellipse cx="28" cy="30" rx="6" ry="3" />
      <path d="M4 46 Q16 42 28 44 Q40 42 52 46" />
    </svg>
  ),
  "thirroul": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Escarpment cliff + sea */}
      <path d="M4 28 L16 28 L22 16 L36 20 L44 10 L52 14 L52 36 L4 36 Z" />
      <path d="M4 42 Q10 38 16 42 Q22 46 28 42 Q34 38 40 42 Q46 46 52 42" />
    </svg>
  ),
  "corrimal": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Industrial chimney stacks (coal heritage) */}
      <rect x="10" y="14" width="8" height="32" /><rect x="24" y="8" width="8" height="38" /><rect x="38" y="18" width="8" height="28" />
      <path d="M10 14 Q14 8 18 14" /><path d="M24 8 Q28 2 32 8" /><path d="M38 18 Q42 12 46 18" />
      <line x1="4" y1="46" x2="52" y2="46" />
    </svg>
  ),
  "fairy-meadow": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Flower */}
      <circle cx="28" cy="28" r="5" />
      <ellipse cx="28" cy="16" rx="4" ry="7" /><ellipse cx="28" cy="40" rx="4" ry="7" />
      <ellipse cx="16" cy="28" rx="7" ry="4" /><ellipse cx="40" cy="28" rx="7" ry="4" />
      <ellipse cx="19.5" cy="19.5" rx="4" ry="7" transform="rotate(-45 19.5 19.5)" />
      <ellipse cx="36.5" cy="19.5" rx="4" ry="7" transform="rotate(45 36.5 19.5)" />
      <ellipse cx="19.5" cy="36.5" rx="4" ry="7" transform="rotate(45 19.5 36.5)" />
      <ellipse cx="36.5" cy="36.5" rx="4" ry="7" transform="rotate(-45 36.5 36.5)" />
      <line x1="28" y1="33" x2="28" y2="50" />
    </svg>
  ),
  "helensburgh": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Forest / tall trees */}
      <polygon points="14,42 20,22 26,42" /><polygon points="22,42 28,16 34,42" /><polygon points="30,42 36,22 42,42" />
      <line x1="4" y1="42" x2="52" y2="42" />
      <line x1="20" y1="34" x2="20" y2="42" /><line x1="28" y1="34" x2="28" y2="42" /><line x1="36" y1="34" x2="36" y2="42" />
    </svg>
  ),
  "barrack-heights": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Houses on elevated ground */}
      <path d="M4 36 Q16 28 28 30 Q40 28 52 36" />
      <path d="M12 30 L18 22 L24 30 Z" /><rect x="13" y="30" width="10" height="8" />
      <path d="M30 28 L36 20 L42 28 Z" /><rect x="31" y="28" width="10" height="8" />
      <line x1="4" y1="44" x2="52" y2="44" />
    </svg>
  ),
  "barrack-point": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Lighthouse with light rays */}
      <rect x="22" y="20" width="12" height="26" /><polygon points="22,20 28,8 34,20" /><rect x="18" y="46" width="20" height="4" />
      <circle cx="28" cy="20" r="3" fill="white" stroke="none" />
      <line x1="34" y1="14" x2="44" y2="8" /><line x1="36" y1="20" x2="48" y2="18" /><line x1="34" y1="26" x2="44" y2="30" />
    </svg>
  ),
  "shell-cove": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Sailboat */}
      <path d="M28 10 L28 40" /><path d="M28 12 L46 36 L28 36 Z" /><path d="M28 18 L14 36 L28 36 Z" />
      <path d="M14 40 Q28 44 42 40" />
      <path d="M4 46 Q14 42 22 46 Q30 50 38 46 Q46 42 52 46" />
    </svg>
  ),
  "shellharbour-city-centre": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Modern commercial buildings */}
      <rect x="4" y="22" width="14" height="26" /><rect x="20" y="12" width="16" height="36" /><rect x="38" y="18" width="14" height="30" />
      <rect x="8" y="26" width="4" height="4" /><rect x="8" y="34" width="4" height="4" />
      <rect x="24" y="16" width="4" height="4" /><rect x="30" y="16" width="4" height="4" /><rect x="24" y="24" width="4" height="4" /><rect x="30" y="24" width="4" height="4" />
      <rect x="42" y="22" width="4" height="4" /><rect x="42" y="30" width="4" height="4" />
      <line x1="4" y1="48" x2="52" y2="48" />
    </svg>
  ),
  "warilla": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Lakeshore / waterfront */}
      <path d="M4 30 Q12 24 20 28 Q28 32 36 28 Q44 24 52 28" />
      <path d="M4 38 Q12 32 20 36 Q28 40 36 36 Q44 32 52 36" />
      <path d="M4 46 Q12 40 20 44 Q28 48 36 44 Q44 40 52 44" />
      <path d="M14 28 Q16 20 24 18 Q32 16 36 24" />
    </svg>
  ),
  "windang": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Bridge / peninsula */}
      <line x1="4" y1="32" x2="52" y2="32" />
      <path d="M4 32 Q14 18 28 16 Q42 18 52 32" />
      <line x1="12" y1="32" x2="16" y2="22" /><line x1="22" y1="32" x2="24" y2="18" /><line x1="34" y1="32" x2="32" y2="18" /><line x1="44" y1="32" x2="40" y2="22" />
      <path d="M4 40 Q14 36 22 40 Q30 44 38 40 Q46 36 52 40" />
    </svg>
  ),
  "calderwood": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Valley with new homes */}
      <path d="M4 44 Q14 28 28 24 Q42 28 52 44" />
      <path d="M16 38 L20 30 L24 38 Z" /><rect x="17" y="38" width="6" height="6" />
      <path d="M32 36 L36 28 L40 36 Z" /><rect x="33" y="36" width="6" height="6" />
      <line x1="4" y1="48" x2="52" y2="48" />
    </svg>
  ),
  "tullimbar": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Rolling hills / estate */}
      <path d="M4 40 Q14 24 24 28 Q34 32 44 20 Q52 12 52 40" />
      <path d="M4 48 Q16 42 28 46 Q40 42 52 48" />
    </svg>
  ),
  "yellow-rock-ridge": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Rocky escarpment */}
      <path d="M4 46 L10 36 L16 40 L22 24 L28 28 L34 18 L40 26 L46 20 L52 32 L52 46 Z" />
      <line x1="4" y1="46" x2="52" y2="46" />
    </svg>
  ),
  "blackbutt": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Eucalyptus gum tree */}
      <line x1="28" y1="48" x2="28" y2="20" />
      <path d="M28 20 Q18 14 14 8 Q22 6 28 14 Q34 6 42 8 Q38 14 28 20" />
      <path d="M28 28 Q20 24 16 18" /><path d="M28 28 Q36 24 40 18" />
      <path d="M28 36 Q22 32 18 28" /><path d="M28 36 Q34 32 38 28" />
    </svg>
  ),
  "dunmore": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Rural / pastoral fence + rolling hill */}
      <path d="M4 36 Q16 26 28 28 Q40 30 52 24" />
      <line x1="12" y1="32" x2="12" y2="44" /><line x1="22" y1="30" x2="22" y2="42" /><line x1="32" y1="30" x2="32" y2="42" /><line x1="42" y1="28" x2="42" y2="40" />
      <line x1="12" y1="36" x2="42" y2="32" /><line x1="12" y1="40" x2="42" y2="36" />
    </svg>
  ),
  "croom": (
    <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {/* Open fields / horizon */}
      <path d="M4 30 Q16 26 28 28 Q40 30 52 26" />
      <line x1="4" y1="38" x2="52" y2="38" />
      <line x1="4" y1="46" x2="52" y2="46" />
      <circle cx="40" cy="18" r="6" />
      <line x1="40" y1="10" x2="40" y2="8" /><line x1="34" y1="12" x2="32" y2="10" /><line x1="32" y1="18" x2="30" y2="18" />
    </svg>
  ),
};

const fallbackIcon = (
  <svg viewBox="0 0 56 56" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M28 8 L4 28 L10 28 L10 48 L22 48 L22 36 L34 36 L34 48 L46 48 L46 28 L52 28 Z" />
  </svg>
);

function SuburbCard({ suburb, blurred }: { suburb: Suburb; blurred: boolean }) {
  const icon = suburbIcons[suburb.slug] ?? fallbackIcon;
  return (
    <Link href={`/suburbs/${suburb.slug}`} className="block group">
      <div
        style={{
          position: "relative",
          aspectRatio: "3/2",
          border: "1px solid #5BC2E7",
          overflow: "hidden",
          opacity: blurred ? 0.45 : 1,
          transition: "opacity 0.3s ease",
          backgroundColor: "#5BC2E7",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Suburb-specific icon */}
        <div style={{ width: "80px", height: "80px", opacity: 0.35, transition: "opacity 0.25s ease" }} className="group-hover:opacity-60">
          {icon}
        </div>

        {/* Arrow on hover */}
        <div style={{ position: "absolute", top: "14px", right: "14px", backgroundColor: "rgba(255,255,255,0.9)", padding: "6px", opacity: 0, transition: "opacity 0.2s ease" }} className="group-hover:opacity-100">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0D3348" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </div>

        {/* Blue bar — suburb name + avg DOM */}
        <div className="flex items-center justify-between" style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#5BC2E7", padding: "14px 20px" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "#ffffff", fontWeight: 300, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            {suburb.name}
          </h3>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "9px", color: "rgba(255,255,255,0.65)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "2px" }}>Avg DOM</p>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: "12px", color: "#ffffff", fontWeight: 500 }}>{suburb.daysOnMarket}d</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function SuburbListings({ suburbs }: { suburbs: Suburb[] }) {
  const [search, setSearch] = useState("");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const filtered = suburbs.filter((s) =>
    !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section style={{ backgroundColor: "#ffffff", paddingTop: "120px", paddingBottom: "60px" }}>

      {/* Header + search */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 mb-8"
          style={{ borderBottom: "1px solid #E8E5DF" }}>
          <div>
            <span className="label-tag">Suburb Guides</span>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "#000000", fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
              Explore the Illawarra
            </h2>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search suburb..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 text-[12px] outline-none"
              style={{
                fontFamily: "var(--font-sans)",
                border: search ? "1px solid #000000" : "1px solid #DAD7CE",
                backgroundColor: search ? "#000000" : "transparent",
                color: search ? "#ffffff" : "#7a7265",
                letterSpacing: "0.04em",
                width: "160px",
              }}
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#ffffff" }}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: "10px", height: "10px" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto px-5 sm:px-8"
          style={{ gap: "40px" }}>
          {filtered.map((s) => (
            <div key={s.slug}
              onMouseEnter={() => setHoveredSlug(s.slug)}
              onMouseLeave={() => setHoveredSlug(null)}>
              <SuburbCard suburb={s} blurred={!!hoveredSlug && hoveredSlug !== s.slug} />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "#000000", fontWeight: 300, letterSpacing: "-0.02em", marginBottom: "10px" }}>
            No suburbs match your search
          </p>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: "13px", color: "#a2b0aa" }}>
            Try a different name or{" "}
            <button onClick={() => setSearch("")} style={{ color: "#5BC2E7", textDecoration: "underline" }}>clear search</button>.
          </p>
        </div>
      )}
    </section>
  );
}
