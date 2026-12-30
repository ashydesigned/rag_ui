import { useId, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { BidiText } from "@/components/ui/BidiText";

/** One disclosure pattern for forms, worksheets and assessments. */
export interface GuideContent {
  title: string;
  instructions: string;
  example: string;
  /** Optional non-autoplay video with its own accessible controls/captions. */
  video?: ReactNode;
}

export function GuideCard({
  title,
  instructions,
  example,
  video,
}: GuideContent) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <section
      dir="rtl"
      data-guide-card
      className="min-w-0 rounded-xl border border-[#e2e8f0] bg-[#f5f7fb] text-slate-800 wrap-anywhere"
    >
      <button
        type="button"
        id={id + "-trigger"}
        aria-expanded={open}
        aria-controls={id + "-content"}
        onClick={() => setOpen((previous) => !previous)}
        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-sm font-bold focus-visible:outline-2 focus-visible:outline-[#1d4ed8]"
      >
        <BookOpen
          size={18}
          strokeWidth={1.85}
          className="shrink-0 text-[#d97706]"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <BidiText text={title} />
        </span>
        <ChevronDown
          size={18}
          strokeWidth={1.85}
          aria-hidden="true"
          className={`shrink-0 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={id + "-content"}
        role="region"
        aria-labelledby={id + "-trigger"}
        hidden={!open}
      >
        {open && (
          <div className="space-y-3 border-t border-[#e2e8f0] px-3 py-3 text-sm leading-7">
            <p className="whitespace-pre-line">
              <BidiText text={instructions} />
            </p>
            <div className="rounded-lg border border-[#e2e8f0] bg-white p-3">
              <p className="font-bold text-[#92400e]">مثال</p>
              <p className="whitespace-pre-line">
                <BidiText text={example} />
              </p>
            </div>
            {video != null && (
              <div
                data-guide-video
                className="min-w-0 max-w-full [&_video]:h-auto [&_video]:max-w-full [&_iframe]:max-w-full"
              >
                {video}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
