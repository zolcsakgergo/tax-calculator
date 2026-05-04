"use client";

import { TaxComparison, TaxResult, formatRON, formatPct } from "@/hooks/useTaxCalculator";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { Crown, TrendingUp, TrendingDown, Minus } from "lucide-react";

// ─── Custom tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded text-sm" style={{
      background: "var(--obsidian-4)",
      border: "1px solid var(--border)",
      color: "var(--parchment)",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <p style={{ color: "var(--gold)", fontFamily: "'Playfair Display', serif", marginBottom: 4 }}>
        {payload[0].name}
      </p>
      <p className="font-mono-num">{formatRON(payload[0].value)} RON</p>
    </div>
  );
};

// ─── Panel header ─────────────────────────────────────────────────────────────
function PanelLabel({ isWinner, type }: { isWinner: boolean; type: "pfa" | "srl" }) {
  if (!isWinner) return null;
  return (
    <span className={`winner-badge ${type === "srl" ? "winner-badge-srl" : ""} inline-flex items-center gap-1 px-2.5 py-1 rounded-sm`}>
      <Crown size={10} />
      Varianta optimă
    </span>
  );
}

// ─── Stat row ─────────────────────────────────────────────────────────────────
function StatRow({
  label,
  value,
  unit = "RON",
  highlight = false,
  negative = false,
}: {
  label: string;
  value: number;
  unit?: string;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div className={`flex justify-between items-baseline gap-4 py-1.5 border-b border-[var(--border)] last:border-0 ${highlight ? "mt-2 pt-2" : ""}`}>
      <span className={`text-xs leading-tight ${highlight ? "text-[var(--parchment-dim)] font-medium" : "text-[var(--text-muted)]"}`}>
        {label}
      </span>
      <span className={`font-mono-num text-sm tabular-nums flex-shrink-0 ${
        highlight
          ? "text-[var(--parchment)] font-semibold"
          : negative
          ? "text-[#e06080]"
          : "text-[var(--text-secondary)]"
      }`}>
        {negative && value > 0 ? "−" : ""}
        {formatRON(value)} {unit}
      </span>
    </div>
  );
}

// ─── Single structure panel ───────────────────────────────────────────────────
function TaxPanel({
  type,
  result,
  isWinner,
  srlHasEmployee,
}: {
  type: "pfa" | "srl";
  result: TaxResult;
  isWinner: boolean;
  srlHasEmployee: boolean;
}) {
  const isPFA = type === "pfa";
  const label = isPFA ? "PFA" : "Microîntreprindere";
  const sublabel = isPFA ? "Sistem real" : `SRL · impozit ${srlHasEmployee ? "1%" : "3%"}`;

  return (
    <div className={`${isPFA ? "panel-pfa" : "panel-srl"} ${isWinner ? "winner" : ""} rounded-lg p-5 flex flex-col gap-4 fade-in-up ${isPFA ? "delay-3" : "delay-4"}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className={`font-display text-xl font-bold ${isPFA ? "text-[var(--gold-light)]" : "text-[#f0a0b0]"}`}>
            {label}
          </h3>
          <p className="text-[11px] text-[var(--text-muted)] tracking-wide mt-0.5">
            {sublabel}
          </p>
        </div>
        <PanelLabel isWinner={isWinner} type={type} />
      </div>

      {/* Net take-home hero */}
      <div className={`rounded px-4 py-4 text-center ${isPFA ? "bg-[rgba(201,168,76,0.06)]" : "bg-[rgba(163,45,66,0.08)]"} border ${isPFA ? "border-[rgba(201,168,76,0.12)]" : "border-[rgba(163,45,66,0.15)]"}`}>
        <p className="text-[10px] tracking-widest uppercase text-[var(--text-muted)] mb-1">
          Venit net anual
        </p>
        <p className={`font-mono-num text-3xl font-bold ${isPFA ? "text-[var(--gold-light)]" : "text-[#f0a0b0]"}`}>
          {formatRON(result.netTakeHome)}
        </p>
        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">RON / an</p>
        <p className="font-mono-num text-sm text-[var(--text-secondary)] mt-1.5">
          ≈ {formatRON(result.netTakeHome / 12 / 5)} EUR/lună
        </p>
      </div>

      {/* Breakdown stats */}
      <div className="space-y-0">
        <StatRow label="Cifră de afaceri brută" value={result.annualRevenueRON} />
        <StatRow label="Cheltuieli deductibile" value={result.annualExpensesRON} negative />
        <StatRow label="Profit net" value={result.netProfit} highlight />
        {isPFA ? (
          <>
            <StatRow label="CAS pensie (25%)" value={result.cas} negative />
            <StatRow label="CASS sănătate (10%)" value={result.cass} negative />
            <StatRow label="Impozit venit (10%)" value={result.incomeTax} negative />
          </>
        ) : (
          <>
            <StatRow label={`Impozit cifră afaceri (${srlHasEmployee ? "1" : "3"}%)`} value={result.turnoverTax} negative />
            <StatRow label="Impozit dividende (16%)" value={result.dividendTax} negative />
            <StatRow label="CASS dividende (10%)" value={result.cassOnDividends} negative />
          </>
        )}
        <StatRow label="Povară fiscală totală" value={result.totalTaxBurden} negative />
      </div>

      {/* Effective rate chip */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded text-sm border ${isPFA ? "border-[var(--border)] bg-[rgba(201,168,76,0.04)]" : "border-[rgba(163,45,66,0.2)] bg-[rgba(124,34,48,0.08)]"}`}>
        <span className="text-xs text-[var(--text-muted)]">Rată efectivă impozitare:</span>
        <span className={`font-mono-num font-semibold ml-auto ${isPFA ? "text-[var(--gold)]" : "text-[#f0a0b0]"}`}>
          {formatPct(result.effectiveTaxRate)}
        </span>
      </div>

      {/* Donut chart */}
      <div>
        <p className="text-[10px] tracking-widest uppercase text-[var(--text-muted)] mb-2 text-center">
          Distribuție fiscală
        </p>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={result.breakdown}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={68}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              strokeWidth={0}
            >
              {result.breakdown.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-1 gap-1 mt-1">
          {result.breakdown.slice(0, 4).map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: item.color }} />
              <span className="truncate">{item.name}</span>
              <span className="ml-auto font-mono-num text-[var(--text-secondary)]">{formatRON(item.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Comparison bar chart ─────────────────────────────────────────────────────
function ComparisonChart({ comparison }: { comparison: TaxComparison }) {
  const { pfa, srl } = comparison;

  const data = [
    {
      name: "Venit net",
      PFA: Math.round(pfa.netTakeHome),
      SRL: Math.round(srl.netTakeHome),
    },
    {
      name: "Taxe totale",
      PFA: Math.round(pfa.totalTaxBurden),
      SRL: Math.round(srl.totalTaxBurden),
    },
    {
      name: "Profit net",
      PFA: Math.round(pfa.netProfit),
      SRL: Math.round(srl.netProfit),
    },
  ];

  const formatAxis = (val: number) =>
    val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val);

  return (
    <div className="geo-border rounded-lg p-5 fade-in-up delay-5">
      <h3 className="font-display text-base font-semibold text-[var(--parchment)] mb-4">
        Comparație vizuală
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barGap={6} barCategoryGap="30%">
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(201,168,76,0.08)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--text-muted)", fontSize: 11, fontFamily: "DM Sans" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatAxis}
            tick={{ fill: "var(--text-muted)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            axisLine={false}
            tickLine={false}
            width={46}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              fontSize: "11px",
              fontFamily: "DM Sans",
              color: "var(--text-secondary)",
              paddingTop: "12px",
            }}
          />
          <Bar dataKey="PFA" fill="var(--gold-dim)" radius={[3, 3, 0, 0]} name="PFA" />
          <Bar dataKey="SRL" fill="var(--wine-light)" radius={[3, 3, 0, 0]} name="SRL Micro" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Winner banner ────────────────────────────────────────────────────────────
function WinnerBanner({ comparison }: { comparison: TaxComparison }) {
  const { winner, pfaAdvantageRON, pfa, srl } = comparison;

  if (winner === "tie") {
    return (
      <div className="flex items-center gap-3 px-5 py-3.5 rounded-lg border border-[var(--border)] bg-[var(--obsidian-3)] fade-in-up delay-2">
        <Minus size={16} className="text-[var(--text-muted)] flex-shrink-0" />
        <p className="text-sm text-[var(--text-muted)]">
          Ambele structuri oferă rezultate similare — diferența este sub 100 RON/an.
        </p>
      </div>
    );
  }

  const isPFAWinner = winner === "pfa";
  const advantage = Math.abs(pfaAdvantageRON);
  const advantageEUR = Math.round(advantage / 5);

  return (
    <div
      className={`flex items-center gap-3 px-5 py-3.5 rounded-lg border fade-in-up delay-2 ${
        isPFAWinner
          ? "border-[rgba(201,168,76,0.3)] bg-[rgba(201,168,76,0.05)]"
          : "border-[rgba(163,45,66,0.3)] bg-[rgba(124,34,48,0.06)]"
      }`}
    >
      {isPFAWinner ? (
        <TrendingUp size={16} className="text-[var(--gold)] flex-shrink-0" />
      ) : (
        <TrendingDown size={16} className="text-[#f0a0b0] flex-shrink-0" />
      )}
      <div className="text-sm leading-relaxed">
        <span className={`font-semibold ${isPFAWinner ? "text-[var(--gold-light)]" : "text-[#f0a0b0]"}`}>
          {isPFAWinner ? "PFA este mai avantajos" : "Microîntreprinderea este mai avantajoasă"}
        </span>
        <span className="text-[var(--text-muted)]">
          {" "}cu{" "}
          <span className="font-mono-num text-[var(--parchment)]">{formatRON(advantage)} RON</span>
          {" "}(≈ <span className="font-mono-num">{formatRON(advantageEUR)} EUR</span>) pe an.
        </span>
      </div>
      <div className="ml-auto text-right flex-shrink-0">
        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">diferență/lună</p>
        <p className={`font-mono-num font-bold text-base ${isPFAWinner ? "text-[var(--gold)]" : "text-[#f0a0b0]"}`}>
          +{formatRON(advantage / 12)} RON
        </p>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function ResultsDisplay({
  comparison,
  srlHasEmployee,
}: {
  comparison: TaxComparison;
  srlHasEmployee: boolean;
}) {
  return (
    <div className="space-y-5">
      <WinnerBanner comparison={comparison} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TaxPanel
          type="pfa"
          result={comparison.pfa}
          isWinner={comparison.winner === "pfa"}
          srlHasEmployee={srlHasEmployee}
        />
        <TaxPanel
          type="srl"
          result={comparison.srl}
          isWinner={comparison.winner === "srl"}
          srlHasEmployee={srlHasEmployee}
        />
      </div>

      <ComparisonChart comparison={comparison} />
    </div>
  );
}
