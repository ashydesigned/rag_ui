import { toPersianDigits } from "@/lib/format";

/**
 * Isolate machine-readable tokens from RTL prose without mutating the source.
 * Numeric/date labels are localized; filenames, URLs, codes and Latin words
 * remain verbatim. For explicitly known identifiers (including all-numeric
 * ones), use literal mode rather than guessing from their spelling.
 */
const TOKEN =
  /(?:https?:\/\/|www\.)[^\s<>"«»،؛؟]+|[\p{L}\p{N}_-]+(?:[./\\][\p{L}\p{N}_-]+)*\.[A-Za-z][A-Za-z0-9_-]*|(?=[A-Za-z0-9_@#./:+%&=~?\\-]*[A-Za-z])[A-Za-z0-9_@#]+(?:[./:@+%&=~?\\-][A-Za-z0-9_@#]+)*(?:\+\+|#)?|#[0-9]+|[+−-]?[0-9۰-۹٠-٩]+(?:[.,٬٫:/×-][0-9۰-۹٠-٩]+)*(?:[%٪+])?/gu;
const NUMBER = /^[+−-]?[0-9۰-۹٠-٩]+(?:[.,٬٫:/×-][0-9۰-۹٠-٩]+)*(?:[%٪+])?$/u;

function displayNumber(value: string) {
  return toPersianDigits(value)
    .replace(/,/g, "٬")
    .replace(/\./g, "٫")
    .replace(/%/g, "٪");
}

interface TextRun {
  start: number;
  end: number;
  text: string;
  numeric: boolean;
}

export function BidiText({
  text,
  literal = false,
}: {
  text: string | number;
  literal?: boolean;
}) {
  const source = String(text);
  if (literal)
    return (
      <bdi dir="ltr" className="wrap-anywhere">
        {source}
      </bdi>
    );

  const runs: TextRun[] = [];
  for (const match of source.matchAll(TOKEN)) {
    const token = match[0];
    const start = match.index;
    const end = start + token.length;
    const numeric = NUMBER.test(token);
    const previous = runs.at(-1);
    // The entire Latin phrase must remain in reading order, not one isolated
    // word at a time. A newline still marks a separate run.
    if (
      !numeric &&
      previous &&
      !previous.numeric &&
      /^[ \t]+$/.test(source.slice(previous.end, start))
    ) {
      previous.text = source.slice(previous.start, end);
      previous.end = end;
    } else {
      runs.push({ start, end, text: token, numeric });
    }
  }

  const result = [];
  let cursor = 0;
  for (const run of runs) {
    if (run.start > cursor) result.push(source.slice(cursor, run.start));
    result.push(
      <bdi key={run.start} dir="ltr" className="wrap-anywhere">
        {run.numeric ? displayNumber(run.text) : run.text}
      </bdi>,
    );
    cursor = run.end;
  }
  if (cursor < source.length) result.push(source.slice(cursor));
  return <>{result}</>;
}
