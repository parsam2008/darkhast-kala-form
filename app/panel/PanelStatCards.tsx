import type { PanelStats } from "./types";
import { formatCount } from "./panelFormatting";
import PanelIcon, { type PanelIconName } from "./PanelIcon";

type PanelStatCardsProps = {
  stats: PanelStats;
};

type StatCardConfig = {
  key: "total" | "active" | "completed" | "cancelled";
  label: string;
  hint: string;
  icon: PanelIconName;
  iconClass: string;
  accentClass: string;
};

const CARD_CONFIG: StatCardConfig[] = [
  {
    key: "total",
    label: "کل درخواست‌ها",
    hint: "از ابتدای عضویت",
    icon: "package",
    iconClass: "bg-rose-50 text-[#BF0016] ring-1 ring-rose-100",
    accentClass: "from-[#300812] via-[#8E000F] to-[#BF0016]",
  },
  {
    key: "active",
    label: "در جریان",
    hint: "در انتظار بررسی و تأمین",
    icon: "clock",
    iconClass: "bg-amber-50 text-amber-600 ring-1 ring-amber-100",
    accentClass: "from-amber-300 to-amber-500",
  },
  {
    key: "completed",
    label: "تکمیل‌شده",
    hint: "تحویل‌شده به درخواست‌کننده",
    icon: "checkCircle",
    iconClass: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
    accentClass: "from-emerald-300 to-emerald-500",
  },
  {
    key: "cancelled",
    label: "لغوشده",
    hint: "بایگانی‌شده در سوابق",
    icon: "xCircle",
    iconClass: "bg-slate-100 text-slate-500 ring-1 ring-slate-200",
    accentClass: "from-slate-300 to-slate-400",
  },
];

const PanelStatCards = ({ stats }: PanelStatCardsProps) => (
  <section aria-label="خلاصه وضعیت درخواست‌ها">
    <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {CARD_CONFIG.map((card) => {
        const value = stats[card.key];
        return (
          <div
            key={card.key}
            className="group relative overflow-hidden rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-32px_rgba(15,23,42,0.7)] transition duration-300 hover:-translate-y-1 hover:border-[#BF0016]/20 hover:shadow-[0_28px_55px_-32px_rgba(142,0,15,0.5)]"
          >
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-l ${card.accentClass} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
            />
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.iconClass}`}
              >
                <PanelIcon name={card.icon} className="h-5 w-5" />
              </span>
            </div>
            <dt className="mt-4 text-xs font-medium text-slate-500">
              {card.label}
            </dt>
            <dd className="mt-1 text-3xl font-bold text-slate-900">
              {formatCount(value)}
            </dd>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-400">
              {card.hint}
            </p>
          </div>
        );
      })}
    </dl>
  </section>
);

export default PanelStatCards;
