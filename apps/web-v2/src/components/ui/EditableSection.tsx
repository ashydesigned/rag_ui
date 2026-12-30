import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Pencil } from "lucide-react";
import { BidiText } from "@/components/ui/BidiText";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { GuideCard, type GuideContent } from "@/components/ui/GuideCard";
import { UnifiedModal } from "@/components/ui/UnifiedModal";

type BaseField = { id: string; label: string; required?: boolean };
export type SectionField =
  | (BaseField & { kind: "text"; value: string; maxLength?: number })
  | (BaseField & {
      kind: "currency";
      value: number | null;
      quickChipsToman?: number[];
    });

interface EditableSectionProps {
  title: string;
  fields: readonly SectionField[];
  guide?: GuideContent;
  /** Commit these scoped fields to the local view's state, or throw on failure. */
  onSave: (fields: readonly SectionField[]) => void;
}

function display(field: SectionField): string {
  if (field.kind === "currency")
    return field.value === null
      ? "وارد نشده"
      : `${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(field.value)} تومان`;
  return field.value.trim() || "وارد نشده";
}

/** A display-only card. Its pencil opens only the fields declared by this section. */
export function EditableSection({
  title,
  fields,
  guide,
  onSave,
}: EditableSectionProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SectionField[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const close = () => {
    setOpen(false);
    setDraft([]);
    setErrors({});
    setSaveError("");
  };
  const edit = () => {
    clearTimeout(timer.current);
    setNotice(false);
    setDraft(fields.map((field) => ({ ...field })));
    setErrors({});
    setSaveError("");
    setOpen(true);
  };
  const change = (index: number, field: SectionField) => {
    setDraft((previous) =>
      previous.map((item, i) => (i === index ? field : item)),
    );
    setErrors((previous) => {
      const next = { ...previous };
      delete next[field.id];
      return next;
    });
    setSaveError("");
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const normalized = draft.map((field) =>
      field.kind === "text" ? { ...field, value: field.value.trim() } : field,
    );
    for (const field of normalized) {
      if (field.required && (field.value === "" || field.value === null))
        nextErrors[field.id] = `${field.label} الزامی است؛ مقدار را وارد کنید.`;
      if (
        field.kind === "text" &&
        field.maxLength !== undefined &&
        field.value.length > field.maxLength
      )
        nextErrors[field.id] =
          `${field.label} طولانی است؛ متن کوتاه‌تری وارد کنید.`;
    }
    setErrors(nextErrors);
    // CurrencyInput restores the last valid value when letters are rejected;
    // never silently save that old value while its validation error is visible.
    const invalid = event.currentTarget.querySelector<HTMLInputElement>(
      '[aria-invalid="true"]',
    );
    if (Object.keys(nextErrors).length || invalid) {
      setSaveError("فیلدهای مشخص‌شده را اصلاح و دوباره ثبت کنید.");
      invalid?.focus();
      return;
    }
    try {
      onSave(normalized);
      close();
      setNotice(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setNotice(false), 3500);
    } catch {
      setSaveError("ثبت انجام نشد؛ داده‌ها حفظ شده‌اند. دوباره تلاش کنید.");
    }
  };

  return (
    <section
      dir="rtl"
      aria-labelledby={id + "-heading"}
      data-editable-section
      className="min-w-0 rounded-2xl border border-[#e2e8f0] bg-white p-3.5 text-slate-900 wrap-anywhere"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={id + "-heading"} className="min-w-0 flex-1 text-sm font-bold">
          <BidiText text={title} />
        </h3>
        <button
          type="button"
          aria-label={`ویرایش ${title}`}
          onClick={edit}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[#1d4ed8] hover:bg-[#f5f7fb] focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
        >
          <Pencil size={18} strokeWidth={1.85} aria-hidden="true" />
        </button>
      </div>
      <dl className="space-y-3 py-2 text-sm">
        {fields.map((field) => (
          <div
            key={field.id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
          >
            <dt className="text-slate-600">
              <BidiText text={field.label} />
            </dt>
            <dd className="min-w-0 max-w-full font-medium">
              <BidiText text={display(field)} />
            </dd>
          </div>
        ))}
      </dl>
      <div role="status" aria-live="polite" aria-atomic="true">
        {notice && (
          <p className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-[#047857]">
            <CheckCircle2
              size={18}
              strokeWidth={1.85}
              className="shrink-0"
              aria-hidden="true"
            />{" "}
            تغییرات با موفقیت ثبت شد.
          </p>
        )}
      </div>
      <UnifiedModal
        open={open}
        onClose={close}
        title={`ویرایش ${title}`}
        footer={
          <>
            <button
              type="button"
              onClick={close}
              className="min-h-11 min-w-11 rounded-xl border border-[#e2e8f0] px-4 text-sm font-bold text-slate-700"
            >
              انصراف
            </button>
            <button
              type="submit"
              form={id + "-form"}
              className="min-h-11 min-w-11 rounded-xl bg-[#1d4ed8] px-4 text-sm font-bold text-white"
            >
              ثبت
            </button>
          </>
        }
      >
        <form
          id={id + "-form"}
          noValidate
          onSubmit={save}
          className="min-w-0 space-y-4"
        >
          {guide && <GuideCard {...guide} />}
          {draft.map((field, index) => {
            const inputId = id + "-" + field.id;
            const error = errors[field.id];
            return field.kind === "currency" ? (
              <CurrencyInput
                key={field.id}
                label={field.label}
                valueToman={field.value}
                onChangeToman={(value) => change(index, { ...field, value })}
                {...(field.required ? { required: true } : {})}
                {...(error ? { error } : {})}
                {...(field.quickChipsToman
                  ? { quickChipsToman: field.quickChipsToman }
                  : {})}
              />
            ) : (
              <div key={field.id} className="space-y-1.5">
                <label htmlFor={inputId} className="block text-sm font-medium">
                  <BidiText text={field.label} />
                </label>
                <input
                  id={inputId}
                  type="text"
                  dir="auto"
                  value={field.value}
                  required={field.required}
                  maxLength={field.maxLength}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? inputId + "-error" : undefined}
                  onChange={(event) =>
                    change(index, { ...field, value: event.target.value })
                  }
                  className="min-h-11 w-full min-w-0 rounded-xl border border-[#e2e8f0] bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
                />
                {error && (
                  <p
                    role="alert"
                    id={inputId + "-error"}
                    className="text-xs font-medium text-[#be123c]"
                  >
                    <BidiText text={error} />
                  </p>
                )}
              </div>
            );
          })}
          {saveError && (
            <p role="alert" className="text-sm font-medium text-[#be123c]">
              {saveError}
            </p>
          )}
        </form>
      </UnifiedModal>
    </section>
  );
}
