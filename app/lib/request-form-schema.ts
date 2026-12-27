import { z } from "zod";
import { PRICE_CURRENCIES } from "./price-currency";

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} را وارد کنید.`);

const optionalHttpUrl = z.string().trim().refine(
  (value) => !value || z.url({ protocol: /^https?$/ }).safeParse(value).success,
  "لینک باید با http یا https شروع شود.",
);

export const requestFormSchema = z.object({
  requestUnit: requiredText("واحد درخواست‌کننده"),
  requestDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ درخواست را انتخاب کنید.").refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "تاریخ انتخاب‌شده معتبر نیست."),
  commodityDescription: requiredText("شرح کالا یا خدمات"),
  quantity: z.string().trim().regex(/^[1-9]\d*$/, "تعداد باید یک عدد صحیح بزرگ‌تر از صفر باشد."),
  priceRange: requiredText("حدود قیمت"),
  priceCurrency: z.enum(PRICE_CURRENCIES),
  commodityUsage: requiredText("کاربرد کالا"),
  productLink: optionalHttpUrl,
  emallsProductLink: optionalHttpUrl,
  additionalDetails: z.string(),
  confirmations: z.object({
    requester: requiredText("درخواست‌کننده"),
    verifier: requiredText("تأییدکننده"),
    approver: requiredText("تصویب‌کننده"),
    deliverer: requiredText("تحویل‌دهنده"),
    recipient: requiredText("تحویل‌گیرنده"),
  }),
});

export type RequestFormFieldErrors = Record<string, string>;

export const getRequestFormErrors = (value: unknown): RequestFormFieldErrors => {
  const result = requestFormSchema.safeParse(value);
  if (result.success) return {};
  const errors: RequestFormFieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
};
