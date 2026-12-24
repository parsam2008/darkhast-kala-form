import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "پنل کاربری | فرم درخواست کالا",
  description: "پنل شخصی کاربران برای مدیریت درخواست‌های کالا",
};

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
