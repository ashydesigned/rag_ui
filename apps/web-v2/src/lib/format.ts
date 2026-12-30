const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Converts Latin digits in a number or string to Persian digits. */
export function toPersianDigits(value: number | string): string {
  return String(value).replace(
    /[0-9٠-٩]/g,
    (d) =>
      FA_DIGITS[
        d.charCodeAt(0) >= 0x660 ? d.charCodeAt(0) - 0x660 : Number(d)
      ] ?? d,
  );
}

/** Current time as a Persian clock label, e.g. "۱۴:۳۲". */
export function persianTimeNow(): string {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}
