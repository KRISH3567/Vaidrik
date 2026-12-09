import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";
import type { VerifyRequest } from "@/types";

interface PackPriceFieldsProps {
  lang: Lang;
  form: VerifyRequest;
  inputClassName: string;
  labelExpiry: string;
  labelPrice: string;
  labelUnits: string;
  labelTaxShow: string;
  labelTaxHide: string;
  labelTaxInput: string;
  onFormChange: (next: VerifyRequest) => void;
}

export function PackPriceFields({
  lang,
  form,
  inputClassName,
  labelExpiry,
  labelPrice,
  labelUnits,
  labelTaxShow,
  labelTaxHide,
  labelTaxInput,
  onFormChange,
}: PackPriceFieldsProps) {
  const [showTax, setShowTax] = useState(false);

  return (
    <>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
            {labelExpiry}
          </span>
          <input
            type="text"
            value={form.expiry_date}
            onChange={(e) => onFormChange({ ...form, expiry_date: e.target.value })}
            placeholder="MM/YYYY"
            className={cn(inputClassName, "font-mono-code tabular-nums")}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
            {labelPrice}
          </span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.mrp_printed ?? ""}
            onChange={(e) =>
              onFormChange({
                ...form,
                mrp_printed: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            placeholder="e.g. 210"
            className={cn(inputClassName, "font-mono-code tabular-nums")}
          />
        </label>

        <div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              {labelUnits}
            </span>
            <input
              type="number"
              min="1"
              max="500"
              value={form.units}
              onChange={(e) => onFormChange({ ...form, units: Math.max(1, Number(e.target.value) || 1) })}
              className={cn(inputClassName, "font-mono-code tabular-nums")}
            />
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {[10, 15, 1].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => onFormChange({ ...form, units: cnt })}
                className={cn(
                  "cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors",
                  form.units === cnt
                    ? "border-[var(--bd-blue)] bg-[var(--bd-blue-tint)] text-[var(--bd-blue)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                )}
              >
                {cnt === 1 ? (lang === "hi" ? "1 बोतल" : "1 bottle") : `${cnt} pills`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowTax((v) => !v)}
          className="cursor-pointer text-xs font-medium text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
        >
          {showTax ? labelTaxHide : labelTaxShow}
        </button>

        {showTax && (
          <label className="mt-2 block max-w-[160px]">
            <span className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              {labelTaxInput}
            </span>
            <input
              type="number"
              min="0"
              max="28"
              step="1"
              value={form.gst_percent}
              onChange={(e) => onFormChange({ ...form, gst_percent: Number(e.target.value) || 0 })}
              className={cn(inputClassName, "font-mono-code tabular-nums")}
            />
          </label>
        )}
      </div>
    </>
  );
}
