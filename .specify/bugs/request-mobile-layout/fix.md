# Bug Fix: ثبت درخواست و نتایج ایمالز در موبایل

- **Slug**: request-mobile-layout
- **Fixed**: 2026-12-26
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

اصلاحات responsive موجود در فرم و پنجرهٔ نتایج ایمالز حفظ شد. بازتولید در موبایل نشان داد استایل عمومی `input` اندازهٔ ورودی‌های مخفی انتخاب فایل را تغییر می‌دهد و باعث overflow افقی می‌شود؛ این ورودی‌ها از استایل عمومی خارج شدند. دکمهٔ گرفتن عکس با دوربین نیز فقط در عرض موبایل نمایش داده می‌شود.

## Changes

| File | Change | Notes |
|------|--------|-------|
| `app/globals.css` | modified | انتخابگرهای `input` و focus از `input:not(.sr-only)` استفاده می‌کنند تا ورودی مخفی، ابعاد accessibility خود را حفظ کند. |
| `app/CommodityDetails.tsx` | modified | دکمهٔ دوربین با breakpoint `sm:hidden` در تبلت و دسکتاپ پنهان است. تغییرات responsive محلیِ موجود در این فایل حفظ شدند. |

## Tests Added or Updated

- تست خودکار تازه‌ای اضافه نشد؛ پروژه در این مسیر تست UI موجود ندارد.

## Local Verification

- Commands run: `npx tsc --noEmit` → موفق.
- Commands run: `git diff --check -- app/globals.css app/Form.tsx app/CommodityDetails.tsx` → موفق.
- Commands run: `npm exec eslint -- app/Form.tsx app/CommodityDetails.tsx` → ناموفق به‌علت دو خطای lint موجود در خطوط ۱۱۷ فایل `CommodityDetails.tsx` و ۴۲ فایل `Form.tsx`؛ این خطوط با تغییرات این اصلاح مرتبط نیستند.
- Manual checks: در مرورگر محلی و با شبیه‌سازی نشست کاربر، عرض‌های موبایل ۳۲۰، ۳۷۵ و ۳۹۰ بررسی شدند؛ عرض پیمایش سند با عرض viewport برابر بود و ورودی‌های فایل مخفی ۱ پیکسل باقی ماندند.
- Manual checks: پنجرهٔ ایمالز با پاسخ ساختگی در viewport موبایل باز شد؛ عرض dialog با viewport برابر بود و محتوای بلند در ناحیهٔ داخلی پیمایش شد.
- Manual checks: دکمهٔ دوربین در عرض موبایل قابل نمایش و در عرض دسکتاپ پنهان بود.

## Deviations from Assessment

- بازتولید overflow، علت مستقیم را مشخص کرد: استایل سراسری `input`، ابعاد ورودی‌های `sr-only` را بازنویسی کرده بود. اصلاح در `app/globals.css` انجام شد؛ این فایل در ارزیابی به‌عنوان تغییر احتمالی در نظر گرفته شده بود.
- اصلاحات responsive فرم و رندر نتایج ایمالز از قبل به‌صورت تغییرات محلیِ ثبت‌نشده در فایل‌های مرتبط وجود داشتند؛ حفظ شدند و در مرورگر بررسی شدند.

## Follow-ups

- `/speckit-bug-test slug=request-mobile-layout` را اجرا کنید تا رفتار اصلاح‌شده طبق گزارش باگ ثبت و تأیید شود.
