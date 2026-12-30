import { BidiText } from "@/components/ui/BidiText";
import React, { useId, useState } from "react";

export type CurrencyUnit = "toman" | "rial";

export interface CurrencyInputProps {
  label: string;
  valueToman: number | null;
  onChangeToman: (valueToman: number | null) => void;
  defaultUnit?: CurrencyUnit;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  quickChipsToman?: number[];
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[,٬،\s_]/g, "");
}

function formatFaNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

const ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const TEENS = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
];
const TENS = [
  "",
  "",
  "بیست",
  "سی",
  "چهل",
  "پنجاه",
  "شصت",
  "هفتاد",
  "هشتاد",
  "نود",
];
const HUNDREDS = [
  "",
  "صد",
  "دویست",
  "سیصد",
  "چهارصد",
  "پانصد",
  "ششصد",
  "هفتصد",
  "هشتصد",
  "نهصد",
];
const SCALES = ["", "هزار", "میلیون", "میلیارد", "هزار میلیارد"];

function threeDigitsToWords(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) parts.push(HUNDREDS[h] ?? "");
  if (rem >= 10 && rem < 20) {
    parts.push(TEENS[rem - 10] ?? "");
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0) parts.push(TENS[t] ?? "");
    if (o > 0) parts.push(ONES[o] ?? "");
  }
  return parts.join(" و ");
}

export function numberToPersianWords(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "";
  if (value === 0) return "صفر";
  const rounded = Math.floor(value);
  const chunks: string[] = [];
  let remaining = rounded;
  let scaleIndex = 0;

  while (remaining > 0 && scaleIndex < SCALES.length) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const words = threeDigitsToWords(chunk);
      const scale = SCALES[scaleIndex];
      chunks.unshift(scale ? `${words} ${scale}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }
  return chunks.join(" و ");
}

export function CurrencyInput({
  label,
  valueToman,
  onChangeToman,
  defaultUnit = "toman",
  placeholder = "مثلاً ۴۰٬۰۰۰٬۰۰۰",
  helperText,
  error,
  disabled = false,
  required = false,
  quickChipsToman,
}: CurrencyInputProps) {
  const inputId = useId();
  const errorId = useId();
  const [unit, setUnit] = useState<CurrencyUnit>(defaultUnit);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedNumber =
    valueToman === null
      ? null
      : unit === "toman"
        ? valueToman
        : valueToman * 10;
  const formattedDisplay =
    displayedNumber === null ? "" : formatFaNumber(displayedNumber);
  const effectiveError = error || localError;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw.trim() === "") {
      setLocalError(null);
      onChangeToman(null);
      return;
    }
    const normalized = normalizeDigits(raw);
    if (!/^\d+$/.test(normalized)) {
      setLocalError("فقط عدد وارد کنید و از نوشتن حروف یا نماد خودداری کنید.");
      return;
    }
    const parsed = Number(normalized);
    if (!Number.isSafeInteger(parsed)) {
      setLocalError(
        "عدد واردشده بیش از حد مجاز است. مبلغ را دوباره بررسی کنید.",
      );
      return;
    }
    setLocalError(null);
    onChangeToman(unit === "toman" ? parsed : Math.floor(parsed / 10));
  };

  return (
    <div dir="rtl" className="min-w-0 w-full space-y-1.5 wrap-anywhere">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="min-w-0 text-sm font-medium text-slate-800"
        >
          <BidiText text={label} />
          {required ? <span className="ms-1 text-[#1d4ed8]">*</span> : null}
        </label>
        <div
          role="group"
          aria-label="انتخاب واحد پول"
          className="inline-flex rounded-xl border border-[#e2e8f0] bg-[#f5f7fb] p-0.5"
        >
          {(["toman", "rial"] as const).map((option) => {
            const active = unit === option;
            return (
              <button
                key={option}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => setUnit(option)}
                className={`min-h-11 min-w-11 rounded-lg px-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-[#1d4ed8] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option === "toman" ? "تومان" : "ریال"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={formattedDisplay}
          onChange={handleChange}
          placeholder={placeholder}
          aria-invalid={Boolean(effectiveError)}
          aria-describedby={effectiveError ? errorId : undefined}
          className="min-h-[44px] w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 py-2.5 pl-16 text-left text-sm font-medium text-slate-900 transition placeholder:text-right placeholder:text-slate-400 focus:border-[#1d4ed8] focus:outline-2 focus:outline-[#1d4ed8]/20 disabled:bg-slate-100"
          dir="ltr"
        />
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-medium text-slate-500">
          {unit === "toman" ? "تومان" : "ریال"}
        </span>
      </div>

      {displayedNumber !== null ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            {numberToPersianWords(displayedNumber)}{" "}
            {unit === "toman" ? "تومان" : "ریال"}
          </span>
          <span className="text-slate-500">
            معادل{" "}
            <BidiText
              text={
                unit === "toman"
                  ? `${formatFaNumber(displayedNumber * 10)} ریال`
                  : `${formatFaNumber(Math.floor(displayedNumber / 10))} تومان`
              }
            />
          </span>
        </div>
      ) : helperText ? (
        <p className="text-xs text-slate-500">
          <BidiText text={helperText} />
        </p>
      ) : null}

      {quickChipsToman && quickChipsToman.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {quickChipsToman.map((amount) => (
            <button
              key={amount}
              type="button"
              disabled={disabled}
              onClick={() => {
                setLocalError(null);
                onChangeToman(amount);
              }}
              className="min-h-11 min-w-11 rounded-full border border-[#e2e8f0] bg-[#f5f7fb] px-3 text-xs font-medium text-slate-700 transition hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
            >
              <BidiText text={formatFaNumber(amount)} /> تومان
            </button>
          ))}
        </div>
      ) : null}

      {effectiveError ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[#be123c]"
        >
          <BidiText text={effectiveError} />
        </p>
      ) : null}
    </div>
  );
}
