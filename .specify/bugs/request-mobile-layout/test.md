# Bug Verification: ثبت درخواست و نتایج ایمالز در موبایل

- **Slug**: request-mobile-layout
- **Tested**: 2026-12-26
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

علت overflow در بازتولید مرورگری تأیید شد: پیش از اصلاح، صفحه در عرض محتوایی ۳۷۵ پیکسل، `scrollWidth` برابر ۴۲۴ پیکسل داشت و ورودی‌های `sr-only` عرض کامل می‌گرفتند. پس از اصلاح، عرض پیمایش در viewportهای بررسی‌شده با عرض محتوا برابر شد و پنجرهٔ نتایج ساختگی ایمالز در موبایل بدون سرریز افقی، با پیمایش داخلی نمایش داده شد؛ پاسخ واقعی ایمالز و دستگاه فیزیکی بررسی نشدند.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (pre-fix) | مرورگر محلی، نشست آزمایشی و اندازه‌گیری DOM | pass | در عرض محتوایی ۳۷۵، `documentElement.scrollWidth` برابر ۴۲۴ بود؛ ورودی‌های فایل مخفی ۳۷۵ پیکسل عرض داشتند. |
| Reproduction (post-fix) | مرورگر محلی، عرض‌های بیرونی ۳۲۰، ۳۷۵ و ۳۹۰ | pass | عرض سند با عرض viewport محاسباتی برابر بود؛ ورودی‌های `sr-only` هرکدام ۱ پیکسل بودند. |
| نمایش نتایج | انتخاب تصویر و mock پاسخ `/api/emalls-image-search` در عرض موبایل | pass | dialog برابر عرض viewport بود؛ ناحیهٔ نتایج ۷۰۵ پیکسل محتوا در ارتفاع قابل‌مشاهدهٔ ۴۹۵ پیکسل پیمایش می‌کرد. پاسخ mock شامل نام طولانی محصول، قیمت، فروشگاه و URL بود. |
| نمایش دکمهٔ دوربین | بررسی computed style در عرض‌های محاسباتی ۳۶۰ و ۷۵۳ پیکسل | pass | دکمه در عرض موبایل نمایش داده شد (`flex`) و در عرض دسکتاپ پنهان بود (`none`). |
| تست‌های خودکار | تست UI موجودی پیکربندی نشده | not-run | در `package.json` اسکریپت تست وجود ندارد. |
| Type-check | `npx tsc --noEmit` | pass | بدون خطا. |
| Lint | `npm exec eslint -- app/Form.tsx app/CommodityDetails.tsx` | fail | دو خطای lint در خطوط تغییرنیافتهٔ ۱۱۷ `CommodityDetails.tsx` و ۴۲ `Form.tsx` گزارش شد. |
| Diff check | `git diff --check -- app/globals.css app/Form.tsx app/CommodityDetails.tsx` | pass | موردی گزارش نشد. |

## Output Excerpts

- پیش از اصلاح: `viewport: 375`, `document: 424`; ورودی فایل مخفی: `width: 375.2px`.
- پس از اصلاح: در همهٔ عرض‌های بررسی‌شده، `rootScroll` با `viewport` برابر بود؛ ورودی مخفی: `1px`.
- پنجرهٔ نتایج موبایل: `dialog.width: 305`, `rootScroll: 305`, `scrollHeight: 705`, `clientHeight: 495`.
- Lint: `2 problems (2 errors, 0 warnings)`؛ هر دو محل خطا خارج از خطوط تغییریافته‌اند.

## Residual Risks

- دادهٔ واقعی و متغیر ایمالز دریافت نشد؛ چیدمان با پاسخ ساختگی نماینده بررسی شد.
- بررسی روی مرورگر شبیه‌سازی‌شده انجام شد، نه گوشی فیزیکی.
- خطاهای lint موجود همچنان نیازمند رسیدگی جداگانه هستند.

## Recommendation

اصلاح overflow و نمایش دکمهٔ دوربین در عرض‌های بررسی‌شده تأیید شد. برای بستن کامل گزارش، پاسخ واقعی ایمالز و تجربه روی گوشی فیزیکی نیز بررسی شود؛ فعلاً وضعیت را «partial» نگه دارید.
