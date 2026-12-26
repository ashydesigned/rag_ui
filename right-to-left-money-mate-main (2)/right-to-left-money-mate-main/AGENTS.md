<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- UI is Persian RTL (`<html lang="fa" dir="rtl">`); lay out with logical utilities (ps/pe, start/end) — why: the whole shell mirrors.
- Colour values live only in `src/styles.css` as semantic variables (`--bg-*`, `--text-*`, `--border-*`, `--accent*`, `--bubble-user-grad`); components use `var(--...)` or the mapped utilities (bg-surface, text-fg, border-line, bg-brand), never hex or bg-white/bg-black — why: light/dark theming and the user's rule. The user's `src/index.css` is `src/styles.css` on this stack.
- All sample content lives in `src/data/mock-data.ts`; components read it via props/imports only — why: a real backend will replace that one file.
- The app shell the user calls `src/App.tsx` is `src/components/AppShell.tsx`, rendered by `src/routes/index.tsx` — why: TanStack Start has no App.tsx.
- Icons: lucide-react only.
