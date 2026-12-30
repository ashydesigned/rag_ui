import { describe, expect, it } from "vitest";

// Existing generic library primitives are retained but may not be imported
// directly by product UI; all user-facing windows use UnifiedModal.
const sources = import.meta.glob(
  ["../components/**/*.tsx", "../routes/**/*.tsx"],
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;
const legacy = /\/ui\/(dialog|alert-dialog|sheet|drawer|sidebar)\.tsx$/;

describe("UI control contract", () => {
  it("forbids raw fieldset/legend, range, progress controls and alternate dialog imports in product UI", () => {
    const failures: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      if (legacy.test(path)) continue;
      if (
        /<(?:fieldset|legend|progress)\b/.test(source) ||
        /<input\b[^>]*\btype\s*=\s*["']range["']/is.test(source)
      )
        failures.push(path + ": raw control");
      if (path.endsWith("/UnifiedModal.tsx")) continue;
      if (
        /(?:from\s*|import\s*\()\s*["'][^"']*(?:react-dialog|react-alert-dialog|\/ui\/(?:dialog|alert-dialog|sheet|drawer|sidebar)|vaul)["']/.test(
          source,
        ) ||
        /<(?:Dialog|AlertDialog|Sheet|Drawer)(?:[.A-Z]|\s|>)/.test(source) ||
        /role\s*=\s*["'](?:dialog|alertdialog)["']/.test(source)
      )
        failures.push(path + ": alternate dialog");
    }
    expect(failures).toEqual([]);
  });
});
