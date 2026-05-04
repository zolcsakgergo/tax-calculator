"use client";

import { useMemo } from "react";

// ─── Constants (2026 Romanian Fiscal) ────────────────────────────────────────
const MIN_SALARY_RON = 3_700;          // Salariul minim brut 2026
const EUR_TO_RON_DEFAULT = 5.0;

// CAS brackets (multiples of min salary)
const CAS_CAP_12 = MIN_SALARY_RON * 12;  // 44,400 RON
const CAS_CAP_24 = MIN_SALARY_RON * 24;  // 88,800 RON

// CASS brackets for PFA
const CASS_BRACKET_6  = MIN_SALARY_RON * 6;   // 22,200 RON
const CASS_BRACKET_60 = MIN_SALARY_RON * 60;  // 222,000 RON

// CASS brackets for SRL dividends
const DIV_CASS_BRACKET_6  = MIN_SALARY_RON * 6;   // 22,200 RON
const DIV_CASS_BRACKET_12 = MIN_SALARY_RON * 12;  // 44,400 RON
const DIV_CASS_BRACKET_24 = MIN_SALARY_RON * 24;  // 88,800 RON

// ─── Types ────────────────────────────────────────────────────────────────────
export interface TaxInputs {
  monthlyRevenueEUR: number;
  monthlyExpensesEUR: number;
  hasCIM: boolean;           // Has employment contract elsewhere
  srlHasEmployee: boolean;   // SRL: 1 employee → 1%, no employee → 3%
  eurToRon: number;          // Exchange rate, default 5.0
  casCapChoice: "12" | "24"; // PFA: CAS base cap at 12 or 24 min salaries
}

export interface TaxBreakdownItem {
  name: string;
  value: number;
  color: string;
}

export interface TaxResult {
  annualRevenueRON: number;
  annualExpensesRON: number;
  netProfit: number;

  // PFA-specific
  cas: number;
  cass: number;
  taxableIncome: number;
  incomeTax: number;

  // SRL-specific
  turnoverTax: number;
  dividendTax: number;
  cassOnDividends: number;

  // Summary
  totalTaxBurden: number;
  netTakeHome: number;
  effectiveTaxRate: number;

  breakdown: TaxBreakdownItem[];
}

export interface TaxComparison {
  pfa: TaxResult;
  srl: TaxResult;
  winner: "pfa" | "srl" | "tie";
  pfaAdvantageRON: number;  // positive = PFA wins, negative = SRL wins
}

// ─── PFA Calculation ──────────────────────────────────────────────────────────
function calcPFA(inputs: TaxInputs): TaxResult {
  const { monthlyRevenueEUR, monthlyExpensesEUR, hasCIM, eurToRon, casCapChoice } = inputs;

  const annualRevenueRON  = monthlyRevenueEUR  * 12 * eurToRon;
  const annualExpensesRON = monthlyExpensesEUR * 12 * eurToRon;
  const netProfit         = Math.max(0, annualRevenueRON - annualExpensesRON);

  // CAS: 25% of income base (user-chosen cap: 12 or 24 min salaries)
  const casCap = casCapChoice === "24" ? CAS_CAP_24 : CAS_CAP_12;
  const casBase = Math.min(netProfit, casCap);
  const cas = casBase * 0.25;

  // CASS: 10% of income, auto-bracketed by 6 / 60 min salaries
  // With CIM: minimum floor doesn't apply (CASS already covered by employer)
  let cass = 0;
  if (netProfit > 0) {
    if (hasCIM) {
      // No minimum floor — only pay top-up if income is substantial
      cass = netProfit <= CASS_BRACKET_60
        ? netProfit * 0.10
        : CASS_BRACKET_60 * 0.10;
    } else {
      // Without CIM: minimum CASS = 6 min salaries base
      if (netProfit < CASS_BRACKET_6) {
        cass = CASS_BRACKET_6 * 0.10;  // 2,220 RON minimum
      } else if (netProfit <= CASS_BRACKET_60) {
        cass = netProfit * 0.10;
      } else {
        cass = CASS_BRACKET_60 * 0.10; // 22,200 RON cap
      }
    }
  }

  // Income tax: 10% on (net profit - CAS - CASS)
  const taxableIncome = Math.max(0, netProfit - cas - cass);
  const incomeTax = taxableIncome * 0.10;

  const totalTaxBurden = cas + cass + incomeTax;
  const netTakeHome = netProfit - totalTaxBurden;
  const effectiveTaxRate = netProfit > 0 ? (totalTaxBurden / netProfit) * 100 : 0;

  const breakdown: TaxBreakdownItem[] = [
    { name: "Venit net reținut", value: Math.max(0, netTakeHome), color: "#52bc80" },
    { name: "Impozit pe venit (10%)", value: incomeTax, color: "#c9a84c" },
    { name: "CAS pensie (25%)", value: cas, color: "#8a6d2e" },
    { name: "CASS sănătate (10%)", value: cass, color: "#5a5640" },
    { name: "Cheltuieli deductibile", value: annualExpensesRON, color: "#2e2e3a" },
  ].filter(item => item.value > 0);

  return {
    annualRevenueRON,
    annualExpensesRON,
    netProfit,
    cas,
    cass,
    taxableIncome,
    incomeTax,
    turnoverTax: 0,
    dividendTax: 0,
    cassOnDividends: 0,
    totalTaxBurden,
    netTakeHome,
    effectiveTaxRate,
    breakdown,
  };
}

// ─── SRL (Microenterprise) Calculation ───────────────────────────────────────
function calcSRL(inputs: TaxInputs): TaxResult {
  const { monthlyRevenueEUR, monthlyExpensesEUR, srlHasEmployee, eurToRon } = inputs;

  const annualRevenueRON  = monthlyRevenueEUR  * 12 * eurToRon;
  const annualExpensesRON = monthlyExpensesEUR * 12 * eurToRon;
  const netProfit         = Math.max(0, annualRevenueRON - annualExpensesRON);

  // Turnover tax: 1% (with employee) or 3% (without)
  const turnoverRate  = srlHasEmployee ? 0.01 : 0.03;
  const turnoverTax   = annualRevenueRON * turnoverRate;

  // Distributable profit = net profit - turnover tax (tax is on revenue)
  const distributableProfit = Math.max(0, netProfit - turnoverTax);

  // Dividend tax: 16% on gross dividends
  const dividendTax = distributableProfit * 0.16;

  // CASS on dividends: 10% based on 6/12/24 min salary brackets
  let cassOnDividends = 0;
  if (distributableProfit >= DIV_CASS_BRACKET_6) {
    if (distributableProfit < DIV_CASS_BRACKET_12) {
      cassOnDividends = DIV_CASS_BRACKET_6 * 0.10;  // 2,220 RON
    } else if (distributableProfit < DIV_CASS_BRACKET_24) {
      cassOnDividends = DIV_CASS_BRACKET_12 * 0.10; // 4,440 RON
    } else {
      cassOnDividends = DIV_CASS_BRACKET_24 * 0.10; // 8,880 RON cap
    }
  }

  const netTakeHome = Math.max(0, distributableProfit - dividendTax - cassOnDividends);
  const totalTaxBurden = turnoverTax + dividendTax + cassOnDividends;
  const effectiveTaxRate = netProfit > 0 ? (totalTaxBurden / netProfit) * 100 : 0;

  const breakdown: TaxBreakdownItem[] = [
    { name: "Dividende nete reținute", value: Math.max(0, netTakeHome), color: "#52bc80" },
    { name: "Impozit dividende (16%)", value: dividendTax, color: "#a32d42" },
    { name: `Impozit cifră afaceri (${srlHasEmployee ? "1" : "3"}%)`, value: turnoverTax, color: "#7c2230" },
    { name: "CASS pe dividende (10%)", value: cassOnDividends, color: "#4a2030" },
    { name: "Cheltuieli deductibile", value: annualExpensesRON, color: "#2e2e3a" },
  ].filter(item => item.value > 0);

  return {
    annualRevenueRON,
    annualExpensesRON,
    netProfit,
    cas: 0,
    cass: 0,
    taxableIncome: distributableProfit,
    incomeTax: 0,
    turnoverTax,
    dividendTax,
    cassOnDividends,
    totalTaxBurden,
    netTakeHome,
    effectiveTaxRate,
    breakdown,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useTaxCalculator(inputs: TaxInputs): TaxComparison {
  return useMemo<TaxComparison>(() => {
    const pfa = calcPFA(inputs);
    const srl = calcSRL(inputs);

    const diff = pfa.netTakeHome - srl.netTakeHome;
    const winner: TaxComparison["winner"] =
      Math.abs(diff) < 100 ? "tie" : diff > 0 ? "pfa" : "srl";

    return { pfa, srl, winner, pfaAdvantageRON: diff };
  }, [inputs]);
}

// ─── Formatting helpers ───────────────────────────────────────────────────────
export function formatRON(value: number, decimals = 0): string {
  return new Intl.NumberFormat("ro-RO", {
    style: "decimal",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatEUR(value: number): string {
  return new Intl.NumberFormat("ro-RO", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPct(value: number): string {
  return `${value.toFixed(1)}%`;
}
