"use client";

import { useState, useCallback } from "react";
import { useTaxCalculator, TaxInputs } from "@/hooks/useTaxCalculator";
import CalculatorForm from "@/components/CalculatorForm";
import ResultsDisplay from "@/components/ResultsDisplay";
import ContactModal from "@/components/ContactModal";
import { Calculator, BookOpen, AlertTriangle, Sparkles, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEFAULT_INPUTS: TaxInputs = {
  monthlyRevenueEUR: 3000,
  monthlyExpensesEUR: 300,
  hasCIM: false,
  srlHasEmployee: false,
  eurToRon: 5.0,
  casCapChoice: "24",
};

function HeroBackground() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="40%" r="0%">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#c9a84c" stopOpacity="0" />
        </radialGradient>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(201,168,76,0.04)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      <rect width="100%" height="100%" fill="url(#hero-glow)" />
      <line x1="0" y1="0" x2="100%" y2="100%" stroke="rgba(201,168,76,0.03)" strokeWidth="1" />
      <line x1="100%" y1="0" x2="0" y2="100%" stroke="rgba(201,168,76,0.02)" strokeWidth="1" />
      <g stroke="rgba(201,168,76,0.2)" strokeWidth="1.5" fill="none">
        <path d="M 24 0 L 0 0 L 0 24" />
      </g>
    </svg>
  );
}

export default function Home() {
  const [inputs, setInputs] = useState<TaxInputs>(DEFAULT_INPUTS);
  const [contactOpen, setContactOpen] = useState(false);

  const handleChange = useCallback((next: TaxInputs) => setInputs(next), []);
  const comparison = useTaxCalculator(inputs);

  return (
    <>
      {/* Hero header */}
      <header
        className="relative overflow-hidden py-12 px-4"
        style={{ background: "linear-gradient(180deg, var(--obsidian-2) 0%, var(--obsidian) 100%)" }}
      >
        <HeroBackground />
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-[rgba(201,168,76,0.05)] mb-5 fade-in-up">
            <Sparkles size={11} style={{ color: "var(--gold)" }} />
            <span className="text-[11px] tracking-widest uppercase" style={{ color: "var(--gold-dim)" }}>
              Fiscalitate Creatori Digitali · România 2026
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-3 fade-in-up delay-1" style={{ color: "var(--parchment)" }}>
            <span className="text-gold-gradient">Creator</span>{" "}
            <em>Tax Hub</em>
          </h1>
          <p className="text-base md:text-lg max-w-xl mx-auto mb-6 fade-in-up delay-2"
            style={{ color: "var(--text-secondary)", fontFamily: "'DM Sans', sans-serif", fontWeight: 300 }}>
            Compară impozitarea{" "}
            <strong style={{ color: "var(--parchment)", fontWeight: 500 }}>PFA sistem real</strong> vs.{" "}
            <strong style={{ color: "var(--parchment)", fontWeight: 500 }}>Microîntreprindere (SRL)</strong>{" "}
            și descoperă structura optimă pentru veniturile tale din online.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 fade-in-up delay-3">
            <Button
              onClick={() => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded text-sm font-medium transition-all duration-200 hover:brightness-110"
              style={{ background: "linear-gradient(135deg, var(--gold-dim) 0%, var(--gold) 100%)", color: "var(--obsidian)" }}
            >
              <Calculator size={15} />
              Calculează acum
            </Button>
            <Button
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded text-sm font-medium border transition-all duration-200"
              style={{ borderColor: "var(--border)", color: "var(--parchment-dim)" }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--gold-dim)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--parchment)";
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--parchment-dim)";
              }}
            >
              <BookOpen size={15} />
              Consultă un contabil verificat
            </Button>
          </div>

          <div className="mt-8 flex justify-center fade-in-up delay-4">
            <ChevronDown size={18} className="pulse-gold" style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      </header>

      {/* Calculator main */}
      <main id="calculator" className="flex-1 max-w-5xl mx-auto w-full px-4 py-10 space-y-8">

        {/* Quick stat bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 fade-in-up">
          {[
            { label: "Salariu minim 2026", value: "3.700 RON", note: "baza contributii" },
            { label: "Curs referință BNR", value: "5,00 RON", note: "1 EUR" },
            { label: "Impozit micro (1 ang.)", value: "1%", note: "din cifra de afaceri" },
            { label: "Impozit dividende", value: "16%", note: "cotă 2026" },
          ].map((stat) => (
            <div key={stat.label} className="geo-border rounded p-3 text-center" style={{ background: "var(--obsidian-2)" }}>
              <p className="font-mono-num text-base font-semibold" style={{ color: "var(--gold)" }}>{stat.value}</p>
              <p className="text-[10px] leading-tight mt-0.5" style={{ color: "var(--text-muted)" }}>{stat.label}</p>
              <p className="text-[10px] opacity-70" style={{ color: "var(--text-muted)" }}>{stat.note}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <CalculatorForm inputs={inputs} onChange={handleChange} />

        {/* Divider */}
        <div className="ornament-divider text-[11px] tracking-widest uppercase fade-in-up delay-3">
          <span style={{ color: "var(--text-muted)" }}>rezultate estimate</span>
        </div>

        {/* Results */}
        <ResultsDisplay comparison={comparison} srlHasEmployee={inputs.srlHasEmployee} />

        {/* Accountant CTA */}
        <div
          className="relative overflow-hidden rounded-lg p-6 text-center border fade-in-up"
          style={{
            border: "1px solid var(--border)",
            background: "linear-gradient(135deg, var(--obsidian-3) 0%, rgba(28, 20, 8, 0.95) 100%)",
          }}
        >
          <div className="absolute inset-0 diagonal-accent pointer-events-none opacity-60" />
          <div className="relative z-10">
            <p className="font-display text-lg font-semibold mb-1" style={{ color: "var(--parchment)" }}>
              Ai nevoie de sfat personalizat?
            </p>
            <p className="text-sm mb-4 max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>
              Contabilii noștri parteneri sunt specializați în fiscalitatea creatorilor de conținut din România.
            </p>
            <Button
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg, var(--gold-dim) 0%, var(--gold) 100%)", color: "var(--obsidian)" }}
            >
              <BookOpen size={15} />
              Rezervă o consultație gratuită
            </Button>
          </div>
        </div>
      </main>

      {/* Non-dismissible disclaimer footer */}
      <footer
        className="border-t mt-4"
        style={{ borderColor: "rgba(201,168,76,0.1)", background: "var(--obsidian-2)" }}
      >
        <div className="max-w-5xl mx-auto px-4 py-5">
          <div
            className="flex gap-3 p-4 rounded-lg border"
            style={{ borderColor: "rgba(201,168,76,0.15)", background: "rgba(201,168,76,0.03)" }}
          >
            <AlertTriangle size={16} className="shrink-0 mt-0.5" style={{ color: "var(--gold-dim)" }} />
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              <strong style={{ color: "var(--parchment-dim)" }}>
                Instrument estimativ cu scop educațional exclusiv.
              </strong>{" "}
              Calculele prezentate sunt orientative și se bazează pe legislația fiscală în vigoare la data publicării.
              Nu constituie consultanță fiscală, juridică sau financiară. Valorile reale pot diferi în funcție de
              circumstanțele individuale, deducerile specifice sau modificările legislative ulterioare.
              Consultați întotdeauna un contabil autorizat (CECCAR) sau un consultant fiscal înregistrat (CCF)
              înainte de a lua orice decizie cu privire la structura juridică sau fiscală.
            </p>
          </div>
          <div
            className="flex items-center justify-between mt-4 pt-3 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              © 2026 Creator Tax Hub România — Toate drepturile rezervate
            </p>
            <p className="font-mono-num text-[11px]" style={{ color: "var(--text-muted)" }}>
              v1.0 · Fiscal 2026
            </p>
          </div>
        </div>
      </footer>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}
