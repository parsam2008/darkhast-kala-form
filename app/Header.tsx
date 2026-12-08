"use client";

import Image from "next/image";
import Link from "next/link";
import logo from "../public/HeaderDaricLogo.png";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
const links = [
  { label: "خانه", href: "/" },
  { label: "خدمات", href: "/FormServices" },
  { label: "محصولات", href: "/Products" },
  { label: "درباره ما", href: "/About" },
  { label: "تماس با ما", href: "/Contact" },
];

type HeaderProps = {
  active?: string;
};

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 text-white shadow-[0_10px_30px_-12px_rgba(92,0,10,.55)]
        bg-[radial-gradient(600px_220px_at_85%_-40%,rgba(255,255,255,.28),transparent_70%),radial-gradient(500px_200px_at_10%_140%,rgba(255,90,90,.45),transparent_70%),linear-gradient(120deg,#BF0016,#8E000F)]"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

      <div
        className={`mx-auto flex max-w-6xl items-center gap-7 px-6 transition-[padding] duration-300 ease-in-out motion-reduce:transition-none ${
          scrolled ? "py-2" : "py-[18px]"
        }`}
      >
        <Link
          href="/"
          aria-label="صفحه اصلی"
          className="flex rounded-2xl bg-white p-1 shadow-[0_6px_18px_-6px_rgba(0,0,0,.45)]"
        >
          <Image
            src={logo}
            alt="شرکت سیستم‌های نوین داده‌پردازی دریک"
            loading="eager"
            unoptimized
            className={`block w-auto rounded-[10px] transition-[height] duration-300 ease-in-out motion-reduce:transition-none ${
              scrolled ? "h-10" : "h-14"
            }`}
          />
        </Link>

        <nav
          aria-label="منوی اصلی"
          className={`${open ? "flex" : "hidden"} absolute inset-x-3 top-full mt-2 flex-col rounded-3xl
            bg-gradient-to-br from-[#8E000F] to-[#5C000A] p-2.5
            md:static md:mt-0 md:flex md:flex-row md:gap-1 md:rounded-full md:border md:border-white/20
            md:bg-white/10 md:bg-none md:p-[5px] md:backdrop-blur-md ms-auto`}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`rounded-2xl px-[18px] py-3.5 text-[15px] font-medium md:rounded-full md:py-2 ${
                pathname === link.href
                  ? "bg-white text-[#BF0016]"
                  : "hover:bg-white/20"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="hidden items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-bold text-[#BF0016]
            shadow-[0_8px_20px_-8px_rgba(0,0,0,.5)] md:flex
            focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          درخواست مشاوره
          <svg
            viewBox="0 0 24 24"
            className="h-[18px] w-[18px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>

        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "بستن منو" : "باز کردن منو"}
          onClick={() => setOpen((isOpen) => !isOpen)}
          className="ms-auto flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-xl
            border border-white/20 bg-white/10 md:hidden"
        >
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "translate-y-[7px] rotate-45" : ""
            } transition-transform duration-300 ease-in-out motion-reduce:transition-none`}
          />
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "opacity-0" : ""
            } transition-opacity duration-200 ease-in-out motion-reduce:transition-none`}
          />
          <i
            className={`h-0.5 w-5 rounded bg-white ${
              open ? "-translate-y-[7px] -rotate-45" : ""
            } transition-transform duration-300 ease-in-out motion-reduce:transition-none`}
          />
        </button>
      </div>
    </header>
  );
}
