"use client";

import { useState } from "react";
import { X, Send, Phone, Mail, User, MessageSquare, CheckCircle } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: Props) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSubmitted(true);
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,10,11,0.85)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="geo-border rounded-lg w-full max-w-md bg-[var(--obsidian-3)] shadow-2xl fade-in-up"
        style={{ boxShadow: "0 0 60px rgba(201,168,76,0.08), 0 30px 80px rgba(0,0,0,0.8)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-[var(--border)]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--parchment)]">
              Consultă un contabil verificat
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Echipa noastră te va contacta în 24h
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[var(--obsidian-4)] text-[var(--text-muted)] hover:text-[var(--parchment)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="flex justify-center">
                <CheckCircle size={48} className="text-[var(--green-light)]" style={{ color: "#52bc80" }} />
              </div>
              <div>
                <p className="font-display text-lg text-[var(--parchment)]">Cerere înregistrată!</p>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  Un contabil specializat în fiscalitate pentru creatori te va contacta în cel mult 24 ore.
                </p>
              </div>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-2.5 rounded text-sm font-medium bg-[var(--obsidian-4)] border border-[var(--border)] text-[var(--parchment-dim)] hover:border-[var(--gold-dim)] transition-colors"
              >
                Închide
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: "name" as const, label: "Nume complet", icon: <User size={14} />, type: "text", placeholder: "Ion Popescu", required: true },
                { key: "email" as const, label: "Adresă email", icon: <Mail size={14} />, type: "email", placeholder: "ion@exemplu.ro", required: true },
                { key: "phone" as const, label: "Telefon (opțional)", icon: <Phone size={14} />, type: "tel", placeholder: "07xx xxx xxx", required: false },
              ].map(({ key, label, icon, type, placeholder, required }) => (
                <div key={key} className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-widest text-[var(--text-muted)]">{label}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gold-dim)]">{icon}</span>
                    <input
                      type={type}
                      placeholder={placeholder}
                      required={required}
                      value={form[key]}
                      onChange={set(key)}
                      className="tax-input w-full rounded px-3 py-2.5 pl-9 text-sm"
                    />
                  </div>
                </div>
              ))}

              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-widest text-[var(--text-muted)]">Mesaj (opțional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-[var(--gold-dim)]"><MessageSquare size={14} /></span>
                  <textarea
                    placeholder="Descrie situația ta fiscală..."
                    rows={3}
                    value={form.message}
                    onChange={set("message")}
                    className="tax-input w-full rounded px-3 py-2.5 pl-9 text-sm resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded font-medium text-sm transition-all duration-200 disabled:opacity-60"
                style={{
                  background: loading ? "var(--gold-dim)" : "linear-gradient(135deg, var(--gold-dim), var(--gold))",
                  color: "var(--obsidian)",
                }}
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-[rgba(0,0,0,0.3)] border-t-[var(--obsidian)] rounded-full animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                {loading ? "Se trimite..." : "Trimite cererea"}
              </button>

              <p className="text-[11px] text-center text-[var(--text-muted)] leading-relaxed">
                Datele tale sunt confidențiale și nu vor fi partajate cu terți.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
