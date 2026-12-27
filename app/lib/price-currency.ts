export const PRICE_CURRENCIES = ["USD", "EUR", "IRR", "IRT"] as const;

export type PriceCurrency = (typeof PRICE_CURRENCIES)[number];

const toAsciiDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

export const formatPriceRange = (value: string): string => {
  const digits = toAsciiDigits(value.replace(/[,\u066B\u066C]/g, ""));
  if (!digits || /\D/.test(digits)) return value;
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const PRICE_CURRENCY_LABELS: Record<PriceCurrency, string> = {
  USD: "دلار",
  EUR: "یورو",
  IRR: "ریال",
  IRT: "تومان",
};

const isPriceCurrency = (value: string): value is PriceCurrency =>
  (PRICE_CURRENCIES as readonly string[]).includes(value);

export const formatPriceWithCurrency = (
  priceRange: string,
  priceCurrency?: string,
) => {
  if (!priceCurrency || !isPriceCurrency(priceCurrency)) {
    return priceRange;
  }
  return `${priceRange} ${PRICE_CURRENCY_LABELS[priceCurrency]}`;
};
