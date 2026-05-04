"use client";

import { TaxInputs } from "@/hooks/useTaxCalculator";
import {
  Euro,
  ShoppingBag,
  Briefcase,
  Users,
  TrendingUp,
  ChevronDown,
  Info,
} from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

interface Props {
  inputs: TaxInputs;
  onChange: (inputs: TaxInputs) => void;
}

function Tooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        aria-label="Mai multe informații"
        className="ml-1 text-[var(--text-muted)] hover:text-[var(--gold)] transition-colors"
      >
        <Info size={13} />
      </button>
      {show && (
        <span className="absolute left-6 top-1/2 -translate-y-1/2 z-50 w-56 px-3 py-2 text-xs leading-relaxed bg-[var(--obsidian-4)] border border-[var(--border)] rounded text-[var(--parchment-dim)] shadow-xl pointer-events-none">
          {text}
        </span>
      )}
    </span>
  );
}

interface FieldProps {
  label: string;
  tooltip?: string;
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  suffix?: string;
  prefix?: string;
  min?: number;
  step?: number;
}

function InputField({
  label,
  tooltip,
  icon,
  value,
  onChange,
  suffix,
  prefix,
  min = 0,
  step = 100,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[11px] font-medium tracking-widest uppercase text-[var(--text-muted)]">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative flex items-center">
        <span className="absolute left-3 text-[var(--gold-dim)]">{icon}</span>
        {prefix && (
          <span className="absolute left-9 font-mono-num text-sm text-[var(--text-muted)]">
            {prefix}
          </span>
        )}
        <input
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="tax-input w-full rounded px-3 py-2.5 pl-9 pr-14 text-sm"
          style={{ paddingLeft: prefix ? "3.5rem" : undefined }}
        />
        {suffix && (
          <span className="absolute right-3 font-mono-num text-xs text-[var(--text-muted)] pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function Toggle({
  label,
  tooltip,
  checked,
  onChange,
}: {
  label: string;
  tooltip?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 px-3.5 rounded bg-[var(--obsidian-4)] border border-[var(--border)]">
      <span className="text-sm text-[var(--parchment-dim)] flex items-center gap-1">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </span>
      <Switch
        checked={checked}
        onCheckedChange={(val) => onChange(val)}
        className="data-checked:bg-[var(--gold-dim)] data-unchecked:bg-[var(--obsidian-3)] border border-[var(--border)] data-checked:border-[var(--gold)]"
      />
    </div>
  );
}

function SelectField({
  label,
  tooltip,
  value,
  options,
  onChange,
}: {
  label: string;
  tooltip?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[11px] font-medium tracking-widest uppercase text-[var(--text-muted)]">
        {label}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="tax-input w-full rounded px-3 py-2.5 pr-8 text-sm appearance-none cursor-pointer"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
        />
      </div>
    </div>
  );
}

export default function CalculatorForm({ inputs, onChange }: Props) {
  const set = <K extends keyof TaxInputs>(key: K, value: TaxInputs[K]) =>
    onChange({ ...inputs, [key]: value });

  const setNum = (key: keyof TaxInputs) => (val: string) => {
    const n = parseFloat(val);
    if (!isNaN(n) && n >= 0) set(key, n as never);
    else if (val === "" || val === "0") set(key, 0 as never);
  };

  return (
    <div className="geo-border rounded-lg p-6 diagonal-accent fade-in-up">
      <div className="mb-5">
        <h2 className="font-display text-lg font-semibold text-[var(--parchment)] mb-0.5">
          Date financiare
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Completează cifrele lunare în EUR
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Venituri lunare"
          tooltip="Suma totală încasată lunar din activitatea de creator digital (OnlyFans, YouTube, etc.)"
          icon={<Euro size={15} />}
          value={String(inputs.monthlyRevenueEUR)}
          onChange={setNum("monthlyRevenueEUR")}
          suffix="EUR/lună"
          step={500}
        />

        <InputField
          label="Cheltuieli lunare"
          tooltip="Cheltuielile deductibile aferente activității (echipamente, software, marketing, etc.)"
          icon={<ShoppingBag size={15} />}
          value={String(inputs.monthlyExpensesEUR)}
          onChange={setNum("monthlyExpensesEUR")}
          suffix="EUR/lună"
          step={100}
        />

        <InputField
          label="Curs EUR → RON"
          tooltip="Cursul de schimb utilizat pentru conversie. Implicit 5.0 lei/euro (referință BNR 2026)"
          icon={<TrendingUp size={15} />}
          value={String(inputs.eurToRon)}
          onChange={setNum("eurToRon")}
          suffix="RON"
          step={0.01}
          min={1}
        />

        <SelectField
          label="Bază CAS (pensie PFA)"
          tooltip="Plafonul bazei de calcul pentru contribuția la pensie (CAS). Maxim 12 sau 24 salarii minime."
          value={inputs.casCapChoice}
          options={[
            { value: "12", label: "12 salarii minime (44.400 RON)" },
            { value: "24", label: "24 salarii minime (88.800 RON)" },
          ]}
          onChange={(v) => set("casCapChoice", v as "12" | "24")}
        />
      </div>

      <div className="mt-5 space-y-2.5">
        <p className="text-[11px] font-medium tracking-widest uppercase text-[var(--text-muted)] mb-3">
          Situație personală
        </p>

        <Toggle
          label="Am contract de muncă (CIM) activ"
          tooltip="Dacă ai un contract de muncă activ, CASS-ul aferent este deja plătit de angajator — afectează plafonul minim CASS pentru PFA."
          checked={inputs.hasCIM}
          onChange={(v) => set("hasCIM", v)}
        />

        <Toggle
          label="SRL cu cel puțin 1 angajat"
          tooltip="Microîntreprinderea cu minim 1 angajat full-time beneficiază de cota de 1% în loc de 3% pe cifra de afaceri."
          checked={inputs.srlHasEmployee}
          onChange={(v) => set("srlHasEmployee", v)}
        />
      </div>

      {/* Rate summary strip */}
      <div className="mt-5 pt-4 border-t border-[var(--border)] grid grid-cols-3 gap-3">
        {[
          {
            icon: <Briefcase size={13} />,
            label: "Impozit PFA",
            value: "10%",
          },
          {
            icon: <TrendingUp size={13} />,
            label: "Micro SRL",
            value: inputs.srlHasEmployee ? "1%" : "3%",
          },
          {
            icon: <Users size={13} />,
            label: "Dividende",
            value: "16%",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center gap-1 py-2 px-3 rounded bg-[var(--obsidian-4)] border border-[var(--border)]"
          >
            <span className="text-[var(--gold-dim)]">{item.icon}</span>
            <span className="font-mono-num text-base font-semibold text-[var(--gold)]">
              {item.value}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] text-center leading-tight">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
