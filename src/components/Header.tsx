"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { MenuIcon, CloseIcon, PhoneIcon } from "@/components/icons";

// Header các trang con theo concept trang chủ mới: nền kem, logo mới, nút bo tròn.
export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fsub-chrome sticky top-0 z-50 w-full border-b border-[#ece4d3] bg-[#fbf8f1]/95 backdrop-blur">
      <div className="lp-container flex items-center justify-between gap-4 py-2 lg:gap-8 lg:py-3">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${SITE.name} - Trang chủ`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/landing-v2/logo.webp" alt={SITE.fullName} className="h-14 w-auto lg:h-[72px]" />
        </Link>

        <nav className="hidden items-center gap-1 text-[19px] font-bold text-[#0b1f4b] lg:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname === link.href || pathname?.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 transition-colors hover:bg-[#f0e9da] ${active ? "bg-[#f0e9da]" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a href={SITE.hotlineHref} className="text-[24px] font-extrabold text-[#0b1f4b]">
            {SITE.hotline}
          </a>
          <a
            href={SITE.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#c62a08] px-6 py-3 text-[18px] font-bold text-white transition-colors hover:bg-[#8f1d03]"
          >
            Nhận báo giá
          </a>
        </div>

        <div className="flex gap-2 lg:hidden">
          <a
            href={SITE.hotlineHref}
            aria-label={`Gọi hotline ${SITE.hotline}`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#c62a08] text-white"
          >
            <PhoneIcon className="h-5 w-5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0b1f4b] text-[#0b1f4b]"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
          >
            {open ? <CloseIcon className="h-[22px] w-[22px]" /> : <MenuIcon className="h-[22px] w-[22px]" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#ece4d3] bg-[#fbf8f1] px-4 pb-6 pt-2 lg:hidden">
          <nav className="flex flex-col" aria-label="Điều hướng di động">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3 py-3.5 text-xl font-bold text-[#0b1f4b] ${
                  pathname === link.href ? "bg-[#f0e9da]" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <a
            href={SITE.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block rounded-full bg-[#c62a08] px-6 py-3.5 text-center text-lg font-bold text-white"
          >
            Nhận báo giá qua Zalo
          </a>
        </div>
      )}
    </header>
  );
}
