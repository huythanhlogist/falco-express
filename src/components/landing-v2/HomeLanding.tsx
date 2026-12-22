"use client";

import { Fragment, useState, type ChangeEvent, type MouseEvent } from "react";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { HOME_FAQS } from "./faqs";
import "./home-landing.css";

type Fields = { from: string; to: string; what: string; kg: string };

const shift = (value: number, amount: number) => `${(value * amount).toFixed(1)}px`;

export default function HomeLanding() {
  const [fields, setFields] = useState<Fields>({ from: "Hà Nội", to: "Đức", what: "", kg: "" });
  const [copied, setCopied] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const { from, to, what, kg } = fields;

  const setField =
    (key: keyof Fields) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = e.target;
      setFields((prev) => ({ ...prev, [key]: value }));
      setCopied(false);
    };

  // Chép sẵn nội dung, link vẫn mở Zalo OA bình thường.
  const copyMessage = () => {
    const message = `Chào Falco, mình muốn gửi hàng từ ${from} sang ${to}. Trong thùng có: ${what || "chưa rõ"}. Nặng khoảng ${kg || "?"} kg. Báo giá giúp mình nhé.`;
    navigator.clipboard?.writeText(message).then(
      () => setCopied(true),
      () => {},
    );
  };

  // Thùng và các vệt lệch nhẹ theo chuột, tắt khi máy bật Giảm chuyển động.
  const tilt = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setMouse({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };

  const hint = copied
    ? "Đã chép sẵn, dán vào Zalo là xong"
    : "Có giá sau khoảng 15 phút, trong giờ làm việc";

  return (
    <div
      className="flp"
      style={{
        fontFamily: "'Falco Sans', 'Gill Sans', sans-serif",
        fontVariantNumeric: "lining-nums",
        fontSize: "clamp(20px, 1.6vw, 23px)",
        lineHeight: "1.45",
        color: "#0B1F4B",
        background: "#0A1536",
        overflow: "hidden",
      }}
    >
      <section
        className="hero"
        onMouseMove={tilt}
        style={{ position: "relative", overflow: "hidden", background: "#A9BBD6" }}
      >
        <img
          className="phu"
          src="/images/landing-v2/bau-troi.webp"
          alt=""
          style={{ objectPosition: "50% 100%" }}
          fetchPriority="high"
        />
        <svg
          className="lop bong"
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            transform: `translate(${shift(mouse.x, -14)}, ${shift(mouse.y, -8)})`,
          }}
        >
          <path
            d="M790 540 C590 592 300 630 -40 850 C300 672 590 650 790 598Z"
            fill="#FFB347"
          ></path>
          <path
            d="M790 614 C590 660 310 690 -40 884 C310 730 590 710 790 664Z"
            fill="#FF8A1F"
          ></path>
          <path
            d="M790 680 C600 722 330 748 -20 918 C330 784 600 758 790 714Z"
            fill="#EE4E12"
          ></path>
        </svg>
        <div
          className="bay lop"
          style={{
            position: "absolute",
            transform: `translate(${shift(mouse.x, 26)}, ${shift(mouse.y, 14)})`,
          }}
        >
          <img
            src="/images/landing-v2/thung-falco.webp"
            alt="Thùng hàng Falco dán băng keo vàng bay trên biển mây lúc hoàng hôn"
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              filter: "drop-shadow(0 34px 30px rgba(12,16,60,.45))",
            }}
            fetchPriority="high"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1778 1532"
            style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }}
          >
            <g
              transform="matrix(1.1796 -.2297 .1525 1.2971 917.7 1025.1)"
              fill="#183A8C"
              fontFamily="Patrick Hand, cursive"
            >
              <text x="4" y="-62" fontSize="62">
                Từ {from} sang
              </text>
              <text x="4" y="78" fontSize="146">
                {to}
              </text>
            </g>
          </svg>
        </div>
        <img
          className="phu may"
          src="/images/landing-v2/may-truoc.webp"
          alt=""
          style={{ objectPosition: "50% 100%", pointerEvents: "none" }}
        />
        <div style={{ position: "relative" }}>
          <header
            className="wrap"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "6px 28px",
              paddingTop: "18px",
            }}
          >
            <Link href="/" aria-label="Falco Express, trang chủ" style={{ display: "block" }}>
              <img
                src="/images/landing-v2/logo.webp"
                alt="Falco Express"
                style={{ height: "84px", width: "auto", display: "block" }}
              />
            </Link>
            <nav
              aria-label="Chính"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0 28px",
                fontWeight: "700",
              }}
            >
              <a
                href="#gui-gi"
                style={{ padding: "9px 0", color: "#0B1F4B", textDecoration: "none" }}
              >
                Gửi được gì
              </a>
              <a href="#hoi" style={{ padding: "9px 0", color: "#0B1F4B", textDecoration: "none" }}>
                Hỏi đáp
              </a>
              <Link
                href="/tra-cuu-van-don"
                style={{ padding: "9px 0", color: "#0B1F4B", textDecoration: "none" }}
              >
                Tra vận đơn
              </Link>
              <a
                href={SITE.hotlineHref}
                style={{
                  padding: "9px 0",
                  fontWeight: "800",
                  fontSize: "25px",
                  color: "#0B1F4B",
                  textDecoration: "none",
                }}
              >
                {SITE.hotline}
              </a>
            </nav>
          </header>
          <div className="wrap" style={{ paddingTop: "clamp(22px, 3.6vw, 56px)" }}>
            <h1
              style={{
                margin: "0 0 18px",
                fontWeight: "800",
                fontSize: "clamp(44px, 6.5vw, 94px)",
                lineHeight: "1.02",
                letterSpacing: "-.02em",
                maxWidth: "5.9em",
              }}
            >
              Nhà gói&nbsp;gì, Falco&nbsp;mang sang&nbsp;tận&nbsp;cửa
            </h1>
            <p
              style={{
                margin: "0",
                fontSize: "clamp(20px, 1.75vw, 25px)",
                fontWeight: "500",
                maxWidth: "18em",
                textWrap: "balance",
              }}
            >
              Gửi hàng từ Việt Nam đi Anh, Đức, Pháp, Hà&nbsp;Lan, Séc, Ba&nbsp;Lan. Falco lo luôn
              phần hải quan.
            </p>
          </div>
        </div>
      </section>
      <section
        style={{
          position: "relative",
          background:
            "linear-gradient(180deg, #B9BFCD 0, #E4E3E3 130px, #F4F1ED 46%, #DAD6D1 100%)",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "0",
            right: "0",
            bottom: "74px",
            height: "3px",
            background: "linear-gradient(#B9B4AE, #FFFFFF)",
          }}
        ></div>
        <div className="wrap" style={{ position: "relative", paddingBottom: "130px" }}>
          <form
            onSubmit={(e) => e.preventDefault()}
            style={{
              position: "relative",
              top: "-84px",
              marginBottom: "-6px",
              display: "flex",
              flexWrap: "wrap",
              filter: "drop-shadow(0 24px 26px rgba(16,18,52,.38))",
            }}
          >
            <div
              style={{
                flex: "999 1 640px",
                minWidth: "0",
                boxSizing: "border-box",
                background: "#FFFAF0",
                borderRadius: "16px",
                padding: "26px 32px 28px",
                display: "flex",
                flexWrap: "wrap",
                gap: "20px 28px",
                alignItems: "flex-end",
              }}
            >
              <div style={{ flex: "1 1 170px" }}>
                <label htmlFor="tu" style={{ fontWeight: "500" }}>
                  Gửi từ
                </label>
                <select id="tu" className="fld" value={from} onChange={setField("from")}>
                  <option>Hà Nội</option>
                  <option>Nghệ An</option>
                  <option>Sài Gòn</option>
                  <option>tỉnh khác</option>
                </select>
              </div>
              <div style={{ flex: "1 1 130px" }}>
                <label htmlFor="den" style={{ fontWeight: "500" }}>
                  Sang
                </label>
                <select id="den" className="fld" value={to} onChange={setField("to")}>
                  <option>Đức</option>
                  <option>Anh</option>
                  <option>Pháp</option>
                  <option>Hà Lan</option>
                  <option>Séc</option>
                  <option>Ba Lan</option>
                </select>
              </div>
              <div style={{ flex: "2 1 230px" }}>
                <label htmlFor="mon" style={{ fontWeight: "500" }}>
                  Trong thùng có gì?
                </label>
                <input
                  id="mon"
                  className="fld"
                  type="text"
                  value={what}
                  onChange={setField("what")}
                  placeholder="bún khô, trà, áo ấm…"
                />
              </div>
              <div style={{ flex: "1 1 96px" }}>
                <label htmlFor="kg" style={{ fontWeight: "500" }}>
                  Mấy cân?
                </label>
                <input
                  id="kg"
                  className="fld"
                  type="text"
                  inputMode="decimal"
                  value={kg}
                  onChange={setField("kg")}
                  placeholder="5"
                />
              </div>
            </div>
            <div
              className="xe"
              style={{
                flex: "1 1 270px",
                boxSizing: "border-box",
                background: "#FFFAF0",
                borderRadius: "16px",
                borderLeft: "3px dashed #C9B48E",
                padding: "26px 26px 22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: "10px",
                textAlign: "center",
              }}
            >
              <a
                className="nut"
                href={SITE.zaloHref}
                onClick={copyMessage}
                style={{
                  background: "#D8320C",
                  color: "#FFFFFF",
                  fontSize: "24px",
                  padding: "15px 22px",
                }}
                target="_blank"
                rel="noopener noreferrer"
              >
                Hỏi giá qua Zalo
              </a>
              <p aria-live="polite" style={{ margin: "0", fontSize: "18px", lineHeight: "1.3" }}>
                {hint}
              </p>
            </div>
          </form>
          <h2
            style={{
              margin: "0",
              fontWeight: "800",
              fontSize: "clamp(34px, 4vw, 56px)",
              lineHeight: "1.1",
              letterSpacing: "-.01em",
              marginBottom: "44px",
              textAlign: "center",
            }}
          >
            Nhìn ra cửa sổ, người&nbsp;nhà bạn ở phía nào?
          </h2>
          <div className="hang">
            <Link href="/gui-hang-di-duc" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/duc.webp"
                    alt="Cổng Brandenburg ở Berlin"
                    style={{ objectPosition: "40% 60%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Đức</strong>
              <span className="nho">Berlin, München</span>
            </Link>
            <Link href="/gui-hang-di-anh" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/anh.webp"
                    alt="Phố trung tâm London với xe buýt đỏ"
                    style={{ objectPosition: "52% 80%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Anh</strong>
              <span className="nho">London, Birmingham</span>
            </Link>
            <Link href="/gui-hang-di-phap" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/phap.webp"
                    alt="Góc phố Paris lúc chiều tối"
                    style={{ objectPosition: "45% 50%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Pháp</strong>
              <span className="nho">Paris, Lyon</span>
            </Link>
            <Link href="/gui-hang-di-ha-lan" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/ha-lan.webp"
                    alt="Nhà cổ bên cầu ở Amsterdam"
                    style={{ objectPosition: "27% 40%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Hà Lan</strong>
              <span className="nho">Amsterdam, Rotterdam</span>
            </Link>
            <Link href="/gui-hang-di-sec" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/sec.webp"
                    alt="Mái ngói đỏ khu phố cổ Praha"
                    style={{ objectPosition: "12% 50%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Séc</strong>
              <span className="nho">Praha, Brno</span>
            </Link>
            <Link href="/gui-hang-di-ba-lan" className="cs">
              <span className="vien">
                <span className="kinh">
                  <img
                    src="/images/landing-v2/ba-lan.webp"
                    alt="Dãy nhà phố cổ Warszawa"
                    style={{ objectPosition: "55% 80%" }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="rem" aria-hidden="true"></span>
                  <span className="loa" aria-hidden="true"></span>
                </span>
              </span>
              <strong>Ba Lan</strong>
              <span className="nho">Warszawa, Kraków</span>
            </Link>
          </div>
        </div>
      </section>
      <section
        id="gui-gi"
        style={{ position: "relative", background: "#3A2415", color: "#FFF6E8" }}
      >
        <img
          className="phu"
          src="/images/landing-v2/ban-go.webp"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0",
            background:
              "linear-gradient(180deg, rgba(20,9,3,.82) 0, rgba(40,20,8,.5) 90px, rgba(40,20,8,.42) 60%, rgba(20,9,3,.72) 100%)",
          }}
        ></div>
        <div
          className="wrap"
          style={{
            position: "relative",
            paddingTop: "92px",
            paddingBottom: "110px",
            display: "flex",
            flexWrap: "wrap",
            gap: "56px 64px",
            alignItems: "flex-start",
          }}
        >
          <div style={{ flex: "1 1 540px", minWidth: "0" }}>
            <h2
              style={{
                margin: "0",
                fontWeight: "800",
                fontSize: "clamp(34px, 4vw, 56px)",
                lineHeight: "1.1",
                letterSpacing: "-.01em",
                marginBottom: "16px",
                maxWidth: "12em",
                textShadow: "0 2px 14px rgba(0,0,0,.6)",
              }}
            >
              Bún khô, gói trà, cái áo mẹ mua. Gửi được cả.
            </h2>
            <p
              style={{
                margin: "0 0 40px",
                maxWidth: "26em",
                textShadow: "0 1px 8px rgba(0,0,0,.8)",
              }}
            >
              Đồ ăn cứ để nguyên bao bì có nhãn và hạn dùng. Áo quần hút chân không cho đỡ tốn cước.
            </p>
            <div style={{ position: "relative", height: "clamp(360px, 36vw, 500px)" }}>
              <img
                className="anh"
                src="/images/landing-v2/bun-kho.webp"
                alt="Các gói bún khô Việt Nam trên kệ"
                style={{
                  position: "absolute",
                  left: "0",
                  top: "0",
                  width: "66%",
                  height: "78%",
                  objectPosition: "38% 50%",
                  transform: "rotate(-3deg)",
                }}
                loading="lazy"
                decoding="async"
              />
              <img
                className="anh"
                src="/images/landing-v2/quan-ao.webp"
                alt="Gấp quần áo trước khi đóng thùng"
                style={{
                  position: "absolute",
                  right: "0",
                  bottom: "0",
                  width: "54%",
                  height: "60%",
                  transform: "rotate(4deg)",
                }}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <div
            style={{
              flex: "0 1 470px",
              minWidth: "0",
              position: "relative",
              background: "linear-gradient(100deg, #FFFDF5, #F4ECDA)",
              padding: "54px 38px 40px",
              boxSizing: "border-box",
              transform: "rotate(1.6deg)",
              boxShadow: "0 34px 44px -12px rgba(8,3,0,.7), 0 3px 6px rgba(8,3,0,.45)",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "50%",
                top: "-20px",
                width: "150px",
                height: "42px",
                marginLeft: "-75px",
                background: "#E0A030",
                opacity: ".94",
                transform: "rotate(-2.5deg)",
                boxShadow: "0 3px 5px rgba(0,0,0,.3)",
              }}
            ></div>
            <h3 className="tay" style={{ margin: "0 0 4px", fontSize: "38px", fontWeight: "400" }}>
              Gửi được
            </h3>
            <p className="tay" style={{ margin: "0 0 24px" }}>
              bún, phở khô, gia vị, nước mắm, bánh kẹo, trà, các loại hạt, quần áo, mỹ phẩm, laptop,
              giấy tờ
            </p>
            <h3
              className="tay"
              style={{ margin: "0 0 4px", fontSize: "38px", fontWeight: "400", color: "#C62A08" }}
            >
              Nhắn Falco trước
            </h3>
            <p className="tay" style={{ margin: "0 0 24px" }}>
              thuốc, sạc dự phòng, đồ có thịt hoặc sữa
            </p>
            <h3 className="tay" style={{ margin: "0 0 4px", fontSize: "38px", fontWeight: "400" }}>
              Không nhận
            </h3>
            <p
              className="tay"
              style={{
                margin: "0 0 28px",
                textDecoration: "line-through",
                textDecorationColor: "#C62A08",
                textDecorationThickness: "2px",
              }}
            >
              thuốc lá, hàng cháy nổ, hàng giả
            </p>
            <a
              className="nut"
              href={SITE.zaloHref}
              style={{ background: "#0B1F4B", color: "#FFFFFF", padding: "13px 26px" }}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chụp ảnh món đồ hỏi Falco
            </a>
          </div>
        </div>
      </section>
      <section className="doi">
        <div className="nua">
          <img
            className="phu"
            src="/images/landing-v2/dong-thung.webp"
            alt="Thùng hàng xếp trước cửa một căn nhà tập thể ở Việt Nam"
            style={{ width: "118%", maxWidth: "none", left: "-13%", objectPosition: "0% 40%" }}
            loading="lazy"
            decoding="async"
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "0",
              background: "linear-gradient(180deg, rgba(6,18,24,0) 40%, rgba(6,18,24,.88) 88%)",
            }}
          ></div>
          <div
            className="chu"
            style={{
              position: "absolute",
              left: "max(40px, calc(50% - 600px))",
              bottom: "48px",
              width: "32%",
              color: "#FFFFFF",
            }}
          >
            <h2
              style={{
                margin: "0",
                fontWeight: "800",
                fontSize: "clamp(34px, 4vw, 56px)",
                lineHeight: "1.1",
                letterSpacing: "-.01em",
                marginBottom: "12px",
              }}
            >
              Bên&nbsp;này, bạn&nbsp;lo&nbsp;cái&nbsp;thùng
            </h2>
            <p>
              Nhắn Zalo món đồ với cân nặng là có giá. Rồi mang qua chi nhánh Hà Nội, Nghệ An, Sài
              Gòn, hoặc nhắn khu bạn ở để hỏi Falco tới lấy.
            </p>
          </div>
        </div>
        <div className="nua phai">
          <img
            className="phu"
            src="/images/landing-v2/trao-thung.webp"
            alt="Trao thùng hàng tận tay người nhận"
            style={{ objectPosition: "100% 60%" }}
            loading="lazy"
            decoding="async"
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "0",
              background: "linear-gradient(180deg, rgba(8,16,50,.78) 10%, rgba(8,16,50,0) 62%)",
            }}
          ></div>
          <div
            className="chu tren"
            style={{
              position: "absolute",
              right: "max(40px, calc(50% - 600px))",
              top: "64px",
              width: "38%",
              color: "#FFFFFF",
            }}
          >
            <h2
              style={{
                margin: "0",
                fontWeight: "800",
                fontSize: "clamp(34px, 4vw, 56px)",
                lineHeight: "1.1",
                letterSpacing: "-.01em",
                marginBottom: "12px",
              }}
            >
              Bên đó, người&nbsp;nhà mở&nbsp;cửa&nbsp;nhận
            </h2>
            <p>Hải quan để Falco làm. Bạn có mã vận đơn, mở ra là biết hàng đi tới đâu.</p>
          </div>
        </div>
        <div className="vet v3" aria-hidden="true"></div>
        <div className="vet v2" aria-hidden="true"></div>
        <div className="vet v1" aria-hidden="true"></div>
      </section>
      <section style={{ position: "relative", background: "#0A1536", color: "#FFFFFF" }}>
        <img
          src="/images/landing-v2/tet-den-long.webp"
          alt="Gia đình mặc áo dài giữa những chiếc đèn lồng"
          style={{
            width: "100%",
            height: "clamp(420px, 53vw, 760px)",
            objectFit: "cover",
            objectPosition: "50% 15%",
            display: "block",
          }}
          loading="lazy"
          decoding="async"
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "0",
            right: "0",
            top: "0",
            height: "clamp(420px, 53vw, 760px)",
            background: "linear-gradient(180deg, rgba(10,21,54,0) 52%, #0A1536 99%)",
          }}
        ></div>
        <div
          className="wrap"
          style={{
            position: "relative",
            marginTop: "clamp(-190px, -12vw, -70px)",
            paddingBottom: "70px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "24px 48px",
          }}
        >
          <div style={{ flex: "1 1 560px" }}>
            <h2
              style={{
                margin: "0 0 10px",
                fontWeight: "800",
                fontSize: "clamp(40px, 5.6vw, 80px)",
                lineHeight: "1.04",
                letterSpacing: "-.015em",
                textShadow: "0 3px 26px rgba(10,21,54,.8)",
              }}
            >
              Tết này không về&nbsp;được, thì gửi&nbsp;Tết&nbsp;sang
            </h2>
            <p style={{ margin: "0" }}>
              Mùng Một là thứ Bảy, 6/2/2027. Nhắn sớm để Falco xếp ngày bay.
            </p>
          </div>
          <a
            className="nut"
            href={SITE.zaloHref}
            style={{
              background: "#FF9A2E",
              color: "#1B1030",
              fontSize: "24px",
              padding: "16px 34px",
            }}
            target="_blank"
            rel="noopener noreferrer"
          >
            Hỏi lịch gửi Tết
          </a>
        </div>
      </section>
      <section id="hoi" style={{ position: "relative", background: "#0A1536", color: "#FFFFFF" }}>
        <img
          className="phu"
          src="/images/landing-v2/thanh-pho-dem.webp"
          alt=""
          style={{ opacity: ".62" }}
          loading="lazy"
          decoding="async"
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "0",
            background:
              "linear-gradient(180deg, #0A1536 0, rgba(10,21,54,.5) 30%, rgba(10,21,54,.45) 68%, #0A1536 100%)",
          }}
        ></div>
        <div
          className="wrap"
          style={{
            position: "relative",
            paddingTop: "60px",
            paddingBottom: "90px",
            display: "flex",
            flexWrap: "wrap",
            gap: "44px 80px",
            alignItems: "flex-start",
          }}
        >
          <div style={{ flex: "1 1 360px" }}>
            <h2
              style={{
                margin: "0",
                fontWeight: "800",
                fontSize: "clamp(34px, 4vw, 56px)",
                lineHeight: "1.1",
                letterSpacing: "-.01em",
                marginBottom: "18px",
                textShadow: "0 2px 16px #0A1536",
              }}
            >
              Sắp hạ cánh rồi, còn hỏi gì nữa không?
            </h2>
            <p
              style={{
                margin: "0 0 24px",
                maxWidth: "420px",
                textShadow: "0 1px 10px #0A1536, 0 0 4px #0A1536",
              }}
            >
              Gọi hoặc nhắn, có người trả lời từ thứ 2 đến thứ 7, 8 giờ sáng tới 6 giờ chiều.
            </p>
            <a
              href={SITE.hotlineHref}
              style={{
                fontWeight: "800",
                fontSize: "44px",
                color: "#FFB65C",
                textDecoration: "none",
                textShadow: "0 2px 14px #0A1536",
              }}
            >
              {SITE.hotline}
            </a>
          </div>
          <div
            style={{
              flex: "1 1 560px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {HOME_FAQS.map((faq) => (
              <Fragment key={faq.question}>
                <div className="hoi">{faq.question}</div>
                <div className="dap">{faq.answer}</div>
              </Fragment>
            ))}
          </div>
        </div>
        <footer
          className="wrap"
          style={{
            position: "relative",
            paddingTop: "20px",
            paddingBottom: "50px",
            display: "flex",
            flexWrap: "wrap",
            gap: "30px 72px",
            alignItems: "flex-start",
            color: "#D5DCF0",
          }}
        >
          <img
            src="/images/landing-v2/logo-trang.webp"
            alt="Falco Express"
            style={{ height: "104px", width: "auto", display: "block" }}
            loading="lazy"
            decoding="async"
          />
          <p style={{ margin: "0", flex: "1 1 240px" }}>
            <strong style={{ color: "#FFFFFF" }}>Hà Nội</strong>
            <br />
            Số 4 Quần Ngựa, Ba Đình
          </p>
          <p style={{ margin: "0", flex: "1 1 240px" }}>
            <strong style={{ color: "#FFFFFF" }}>Nghệ An</strong>
            <br />
            Xã Diễn Thọ, Diễn Châu
          </p>
          <p style={{ margin: "0", flex: "1 1 280px" }}>
            <strong style={{ color: "#FFFFFF" }}>TP. Hồ Chí Minh</strong>
            <br />
            3/9 Đồ Sơn, Phường 4, Tân Bình
          </p>
          <nav
            aria-label="Trang khác"
            style={{
              flex: "1 1 100%",
              display: "flex",
              flexWrap: "wrap",
              gap: "0 28px",
              fontSize: "20px",
            }}
          >
            <Link href="/dich-vu" style={{ color: "#D5DCF0", padding: "9px 0" }}>
              Dịch vụ
            </Link>
            <Link href="/gioi-thieu" style={{ color: "#D5DCF0", padding: "9px 0" }}>
              Giới thiệu
            </Link>
            <Link href="/blog" style={{ color: "#D5DCF0", padding: "9px 0" }}>
              Blog
            </Link>
            <Link href="/lien-he" style={{ color: "#D5DCF0", padding: "9px 0" }}>
              Liên hệ
            </Link>
            <Link href="/chinh-sach-bao-mat" style={{ color: "#D5DCF0", padding: "9px 0" }}>
              Chính sách bảo mật
            </Link>
          </nav>
        </footer>
      </section>
    </div>
  );
}
