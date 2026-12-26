import {
  ClipboardCheck,
  GraduationCap,
  HandCoins,
  LayoutDashboard,
  LineChart,
  Scissors,
  ShieldCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

import type { IconKey } from "@/data/mock-data";

/** Maps the icon keys used in mock data to lucide icons. */
export const iconMap: Record<IconKey, LucideIcon> = {
  sparkles: Sparkles,
  dashboard: LayoutDashboard,
  clipboard: ClipboardCheck,
  target: Target,
  graduation: GraduationCap,
  debt: HandCoins,
  shield: ShieldCheck,
  scissors: Scissors,
  chart: LineChart,
};
