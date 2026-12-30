/**
 * All sample content for the UI shell lives here. Components only read from this file,
 * so a real backend can later replace these exports without touching the components.
 */

export type IconKey =
  | "sparkles"
  | "dashboard"
  | "clipboard"
  | "target"
  | "graduation"
  | "debt"
  | "shield"
  | "scissors"
  | "chart";

export interface UserProfile {
  name: string;
  plan: string;
  initials: string;
}

export interface UsageQuota {
  percent: number;
  planName: string;
  usageLabel: string;
  remainingLabel: string;
  remainingValue: string;
  renewLabel: string;
  renewDate: string;
  manageLabel: string;
}

export interface Folder {
  id: string;
  name: string;
  count: string;
}

export interface RecentChat {
  id: string;
  title: string;
  meta: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: IconKey;
  badge?: string;
  children?: { id: string; label: string }[];
}

export interface TopBarStat {
  id: "health" | "priority" | "weekly" | "review";
  label: string;
  value?: string;
  sparkline?: number[];
}

export interface WelcomeStat {
  id: string;
  value: string;
  label: string;
}

export type CardKind = "debt" | "priority";

export interface AssistantReply {
  text: string;
  card?: CardKind;
}

export interface QuickPrompt {
  id: string;
  title: string;
  description: string;
  icon: IconKey;
  prompt: string;
  reply: AssistantReply;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  card?: CardKind;
}

export const brand = {
  title: "دستیار هوشمند مالی",
  newChatLabel: "گفت‌وگوی تازه",
  foldersLabel: "پوشه‌ها",
  chatsLabel: "گفت‌وگوهای شما",
};

export const userProfile: UserProfile = {
  name: "محمد احمدی",
  plan: "پلن حرفه‌ای",
  initials: "م.ا",
};

export const profileEditGuide = {
  title: "راهنمای ویرایش نام",
  instructions:
    "نام موردنظر برای نمایش در حساب و منوی کناری را وارد کنید. تغییرات در این نمونه فقط در همین نشست نمایش داده می‌شوند.",
  example:
    "برای نمونه، نام نمایشی «محمد احمدی» را به «محمد رضایی» تغییر دهید.",
};

export const usageQuota: UsageQuota = {
  percent: 35,
  planName: "پلن حرفه‌ای",
  usageLabel: "مصرف ماهانه",
  remainingLabel: "سهمیهٔ باقی‌مانده",
  remainingValue: "۶۵۰ از ۱٬۰۰۰ پیام",
  renewLabel: "تاریخ تمدید",
  renewDate: "۱ بهمن ۱۴۰۵",
  manageLabel: "مدیریت پلن و مصرف",
};

export const folders: Folder[] = [
  { id: "f1", name: "بدهی‌ها و وام‌ها", count: "۵" },
  { id: "f2", name: "پس‌انداز و صندوق اضطراری", count: "۳" },
  { id: "f3", name: "بودجهٔ خانواده", count: "۴" },
];

export const recentChats: RecentChat[] = [
  { id: "c1", title: "برنامهٔ تسویهٔ بدهی ۱۰۰ میلیونی", meta: "۲ ساعت پیش · ۱۴ پیام" },
  { id: "c2", title: "ساخت صندوق اضطراری سه‌ماهه", meta: "دیروز · ۹ پیام" },
  { id: "c3", title: "کاهش هزینه‌های ماهانهٔ خانه", meta: "۳ روز پیش · ۲۲ پیام" },
  { id: "c4", title: "مرور بودجهٔ آذر ماه", meta: "هفتهٔ پیش · ۷ پیام" },
];

export const navItems: NavItem[] = [
  { id: "coach", label: "مربی هوشمند", icon: "sparkles", badge: "جدید" },
  {
    id: "dashboard",
    label: "داشبورد مالی من",
    icon: "dashboard",
    children: [{ id: "ledger", label: "دفتر ریزتراکنش" }],
  },
  {
    id: "assessments",
    label: "آزمون‌ها و ارزیابی",
    icon: "clipboard",
    children: [
      { id: "assessment-catalog", label: "فهرست آزمون‌ها" },
      { id: "quick-check", label: "سنجش سریع ۹۰ثانیه‌ای" },
      { id: "health-test", label: "آزمون سلامت مالی" },
    ],
  },
  { id: "action-plan", label: "برنامه اقدام و کاربرگ‌ها", icon: "target" },
  {
    id: "courses",
    label: "دوره‌های آموزشی",
    icon: "graduation",
    children: [
      { id: "literacy", label: "سواد مالی" },
      { id: "coach-training", label: "تربیت مربی" },
    ],
  },
];

/** Weekly actions are shared between the top bar and the chat's priority card. */
export const weeklyActions = { done: 2, total: 5 };

export const welcome = {
  headline: "به دستیار هوشمند مالی خوش آمدید",
  subtitle:
    "دربارهٔ بدهی، پس‌انداز و هزینه‌هایتان بپرسید تا با هم یک برنامهٔ روشن و قابل‌اجرا بسازیم.",
  quickStartLabel: "شروع سریع",
  stats: [
    { id: "s2", value: String(recentChats.length), label: "گفت‌وگوهای نمونه" },
  ] satisfies WelcomeStat[],
};

export const quickPrompts: QuickPrompt[] = [
  {
    id: "q-debt",
    title: "برنامه‌ریزی بدهی",
    description: "یک مسیر روشن برای تسویهٔ بدهی‌ها بسازید",
    icon: "debt",
    prompt: "۱۰۰ میلیون تومان بدهی دارم و می‌خواهم برای تسویه‌اش برنامه بریزم.",
    reply: {
      text: "حتماً. برای اینکه برنامهٔ دقیق‌تری پیشنهاد بدهم، اول باید نوع این بدهی را بدانم.",
      card: "debt",
    },
  },
  {
    id: "q-emergency",
    title: "صندوق اضطراری",
    description: "پشتوانه‌ای برای سه تا شش ماه هزینه",
    icon: "shield",
    prompt: "چطور صندوق اضطراری‌ام را کامل کنم؟",
    reply: {
      text: "صندوق اضطراری شما الان معادل ۱٫۵ ماه هزینه است. با کنار گذاشتن هفتگی ۱,۵۰۰,۰۰۰ تومان، در حدود ۴ ماه به هدف سه‌ماهه می‌رسید.",
      card: "priority",
    },
  },
  {
    id: "q-costs",
    title: "کاهش هزینه‌ها",
    description: "هزینه‌های پنهان ماهانه را پیدا کنید",
    icon: "scissors",
    prompt: "کجا می‌توانم هزینه‌های ماهانه‌ام را کم کنم؟",
    reply: {
      text: "بر اساس تراکنش‌های ماه گذشته، سه دستهٔ اشتراک‌ها، غذای بیرون و حمل‌ونقل حدود ۱۸٪ از درآمدتان را می‌گیرند. کاهش ۲۰ درصدی همین سه مورد، ماهانه نزدیک ۲,۴۰۰,۰۰۰ تومان آزاد می‌کند.",
      card: "priority",
    },
  },
  {
    id: "q-assess",
    title: "ارزیابی مالی",
    description: "تصویر کلی از وضعیت مالی‌تان بگیرید",
    icon: "chart",
    prompt: "وضعیت مالی من را ارزیابی کن.",
    reply: {
      text: "در نتیجهٔ نمونه، خلاصهٔ ارزیابی سلامت مالی در بخش آزمون‌ها قابل مشاهده است. برای دیدن نتیجهٔ واقعی باید آزمون را تکمیل کنید.",
      card: "priority",
    },
  },
];

export const suggestionChips: string[] = [
  "بودجهٔ این ماهم را مرور کن",
  "چقدر باید پس‌انداز کنم؟",
  "اولویت پرداخت بدهی‌هایم چیست؟",
  "یک برنامهٔ هفتگی به من بده",
];

/** Shown when an existing conversation is opened from the sidebar. */
export const sampleConversation: ChatMessage[] = [
  {
    id: "sample-1",
    role: "user",
    text: "سلام، ۱۰۰ میلیون تومان بدهی دارم و نمی‌دانم از کجا شروع کنم.",
    time: "۱۰:۲۴",
  },
  {
    id: "sample-2",
    role: "assistant",
    text: "سلام محمد عزیز. نگران نباشید، قدم‌به‌قدم جلو می‌رویم. اول بگویید این بدهی از چه نوعی است.",
    time: "۱۰:۲۴",
    card: "debt",
  },
];

export const debtCard = {
  question: "بدهی ۱۰۰,۰۰۰,۰۰۰ تومان بابت چیست؟",
  options: [
    {
      id: "personal",
      label: "قرض شخصی",
      confirmation:
        "ثبت شد: قرض شخصی. چون سود ندارد، پیشنهاد می‌کنم با طلبکار روی یک برنامهٔ ۱۰ ماهه با قسط ۱۰,۰۰۰,۰۰۰ تومان توافق کنید.",
    },
    {
      id: "bank",
      label: "وام بانکی",
      confirmation:
        "ثبت شد: وام بانکی. با سود حدود ۲۳٪، بهتر است اقساط را سر موعد بپردازید و هر مبلغ اضافه را صرف کاهش اصل وام کنید.",
    },
    {
      id: "cheque",
      label: "بدهی خرید و چک",
      confirmation:
        "ثبت شد: بدهی خرید و چک. تاریخ سررسید چک‌ها اولویت اول است؛ فهرست آن‌ها را به ترتیب تاریخ مرتب می‌کنیم.",
    },
    {
      id: "installment",
      label: "قسطی است",
      confirmation:
        "ثبت شد: بدهی قسطی. مجموع اقساط ماهانه نباید از ۳۰٪ درآمدتان بیشتر شود؛ بر همین اساس برنامه را تنظیم می‌کنم.",
    },
  ],
  followUp: "برای شروع، این اقدام بیشترین اثر را در همین هفته دارد:",
};

export const priorityCard = {
  title: "اولویت فعلی (نمونه)",
  addLabel: "+ افزودن به اقدام‌های هفته",
  addedLabel: "✓ به اقدام‌های هفته اضافه شد",
};

export const defaultReply: AssistantReply = {
  text: "متوجه شدم. با توجه به پروندهٔ مالی شما، پیشنهاد می‌کنم از همین هفته با یک قدم کوچک و مشخص شروع کنیم.",
  card: "priority",
};

export const composer = {
  placeholder: "پیام خود را بنویسید…",
  sendLabel: "ارسال پیام",
  linkedLabel: "متصل به پروندهٔ مالی من",
  disclaimer: "پاسخ‌ها جنبهٔ آموزشی دارند و جایگزین مشاورهٔ مالی تخصصی نیستند.",
  typingLabel: "دستیار در حال نوشتن است",
};

/** A fabricated completed assessment solely for the result-layout preview.
 * Scores, axis definitions and report are not the final assessment formula. */
export interface AssessmentResult {
  title: string;
  sample: boolean;
  score: number;
  axes: readonly { id: string; label: string; shortLabel: string; score: number }[];
  summary: string;
  report: readonly { id: string; heading: string; items: readonly string[] }[];
}

export const sampleAssessmentResult: AssessmentResult = {
  title: "ارزیابی سلامت مالی",
  sample: true,
  score: 70,
  axes: [
    { id: "cash", label: "جریان نقد", shortLabel: "جریان نقد", score: 78 },
    { id: "emergency", label: "صندوق اضطراری", shortLabel: "صندوق", score: 50 },
    { id: "debt", label: "مدیریت بدهی", shortLabel: "بدهی", score: 66 },
    { id: "budget", label: "بودجه‌بندی", shortLabel: "بودجه", score: 84 },
    { id: "saving", label: "پس‌انداز", shortLabel: "پس‌انداز", score: 72 },
    { id: "risk", label: "مدیریت ریسک", shortLabel: "ریسک", score: 70 },
  ],
  summary: "در این نتیجهٔ نمونه، بودجه‌بندی قوی‌ترین محور است و صندوق اضطراری بیشترین فاصله را با سایر محورهای ارزیابی دارد.",
  report: [
    { id: "strengths", heading: "نقاط قوت", items: [
      "بودجه‌بندی: ثبت و دسته‌بندی هزینه‌ها در پاسخ‌های نمونه منظم است.",
      "جریان نقد: برآورد درآمد و هزینه در دادهٔ نمونه شفاف است.",
      "پس‌انداز: هدف مشخص در پاسخ‌های نمونه تعریف شده است.",
    ] },
    { id: "improvements", heading: "موارد قابل اصلاح", items: [
      "صندوق اضطراری: پاسخ نمونه نشان می‌دهد پوشش هزینه‌های پیش‌بینی‌نشده هنوز کامل نیست.",
      "بدهی: فهرست تعهدهای مالی همراه با سررسیدها نیاز به تکمیل دارد.",
      "ریسک: وضعیت پوشش بیمه و هزینه‌های غیرمنتظره باید در ارزیابی بعدی روشن شود.",
    ] },
    { id: "next", heading: "گام پیشنهادی در نمونه", items: [
      "مشخص کردن میزان هزینه‌های ضروری ماهانه در کاربرگ مربوطه.",
      "تکمیل اطلاعات صندوق اضطراری و مرور دوبارهٔ نتیجه پس از ثبت تغییرات.",
    ] },
  ],
};

/** Catalog entries and financial inputs are sample state, not a live user record. */
export type AssessmentEntry = {
  id: string;
  title: string;
  kind: "assessment" | "single-question";
} & (
  | { status: "not-started"; result: null }
  | { status: "completed"; result: AssessmentResult; completedAt: string }
);

export const assessmentCatalog: readonly AssessmentEntry[] = [
  { id: "quick-check", title: "سنجش سریع ۹۰ثانیه‌ای", kind: "assessment", status: "not-started", result: null },
  { id: "health-test", title: "آزمون سلامت مالی", kind: "assessment", status: "completed", result: sampleAssessmentResult, completedAt: "2026-12-28" },
  { id: "self-check", title: "خودارزیابی تک‌سؤالی", kind: "single-question", status: "not-started", result: null },
];

export interface PriorityInputs {
  cashBalanceToman: number | null;
  emergencyBalanceToman: number | null;
  emergencyTargetToman: number | null;
}

export const samplePriorityInputs: PriorityInputs = {
  cashBalanceToman: 2_400_000,
  emergencyBalanceToman: 15_000_000,
  emergencyTargetToman: 30_000_000,
};
