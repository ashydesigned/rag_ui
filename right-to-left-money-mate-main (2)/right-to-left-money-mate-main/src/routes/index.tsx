import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";

const title = "دستیار هوشمند مالی | گفت‌وگو و برنامه‌ریزی مالی";
const description =
  "با دستیار هوشمند مالی دربارهٔ بدهی، صندوق اضطراری و هزینه‌هایتان گفت‌وگو کنید و برنامهٔ اقدام هفتگی بسازید.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppShell,
});
