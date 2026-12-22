"use client";

import { usePathname } from "next/navigation";
import "@/components/landing-v2/fonts.css";
import "@/components/landing-v2/sub-theme.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingHotlineButton from "@/components/FloatingHotlineButton";
import StickyContactBar from "@/components/StickyContactBar";
import ZaloOAWidget from "@/components/ZaloOAWidget";
import OrganizationJsonLd from "@/components/OrganizationJsonLd";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // /t/<slug>: trang tra cứu mang thương hiệu FWD — không được có header/footer/logo Falco.
  const isWhiteLabel = pathname?.startsWith("/t/");
  if (isWhiteLabel) return <div className="min-h-screen">{children}</div>;
  const jsonLd = <OrganizationJsonLd />;
  const isBareLayout = pathname?.startsWith("/admin") || pathname?.startsWith("/fwd");

  // Admin/FWD cũng theo concept mới (đồng bộ với web công khai): dùng chung lớp
  // .lp-theme (góc vuông, màu đặc), giữ bóng đổ cho popup/modal (lp-theme-admin).
  if (isBareLayout) return <div className="lp-theme lp-theme-admin min-h-screen">{children}</div>;

  // Trang chủ mới (landing-v2) có header/chân trang riêng. Các trang con dùng .fsub
  // (concept mới: font Falco Sans, nền kem, bo tròn). JSON-LD, nút gọi, thanh liên hệ, Zalo vẫn giữ.
  const isHome = pathname === "/";

  return (
    <>
      {jsonLd}
      <a
        href="#main"
        className="sr-only z-[60] bg-falco-navy px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Bỏ qua, đến nội dung chính
      </a>
      {!isHome && <Header />}
      <main id="main" className={isHome ? "flex-1" : "fsub flex-1"}>
        {children}
      </main>
      {!isHome && <Footer />}
      {/* chừa chỗ cho thanh liên hệ dính đáy trên mobile để không che chân trang */}
      <div className="h-14 md:hidden" aria-hidden />
      <FloatingHotlineButton />
      <StickyContactBar />
      <ZaloOAWidget />
    </>
  );
}
