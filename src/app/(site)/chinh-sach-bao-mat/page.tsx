import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { SITE } from "@/lib/constants";
import { resolveMetadataOverride } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return resolveMetadataOverride("/chinh-sach-bao-mat", {
    title: "Chính sách bảo mật",
    description:
      "Chính sách bảo mật của Falco Express Logistics: thông tin chúng tôi thu thập, cách sử dụng, bảo vệ và quyền của khách hàng.",
  });
}

const UPDATED = "16/12/2026";

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "1. Thông tin chúng tôi thu thập",
    body: (
      <>
        <p>
          Khi bạn sử dụng dịch vụ hoặc liên hệ với Falco Express, chúng tôi có
          thể thu thập: họ tên, số điện thoại, email, địa chỉ người gửi và
          người nhận, thông tin hàng hoá, mã vận đơn và nội dung trao đổi qua
          website, Zalo hoặc email.
        </p>
      </>
    ),
  },
  {
    title: "2. Mục đích sử dụng",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Tiếp nhận, xử lý và vận chuyển đơn hàng; làm thủ tục hải quan.</li>
        <li>Báo giá, thông báo trạng thái vận đơn và hỗ trợ khách hàng.</li>
        <li>Lập hoá đơn, đối soát và thực hiện nghĩa vụ theo quy định pháp luật.</li>
      </ul>
    ),
  },
  {
    title: "3. Chia sẻ thông tin",
    body: (
      <p>
        Chúng tôi không bán thông tin cá nhân. Thông tin chỉ được chia sẻ với
        các đối tác vận chuyển, hãng bay, đơn vị hải quan cần thiết để hoàn
        thành đơn hàng, hoặc khi cơ quan nhà nước có thẩm quyền yêu cầu.
      </p>
    ),
  },
  {
    title: "4. Dữ liệu từ dịch vụ Google",
    body: (
      <>
        <p>
          Hệ thống tự động hoá nội bộ của Falco Express (Falco n8n) có thể kết
          nối với Gmail và Google Drive của chính Falco Express để đọc email
          bảng giá từ đối tác và lưu tệp vào Google Drive của công ty.
        </p>
        <p className="mt-3">
          Dữ liệu nhận từ Google API chỉ dùng cho mục đích vận hành nội bộ nêu
          trên, không chia sẻ cho bên thứ ba, không dùng cho quảng cáo và tuân
          thủ{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="text-brand-600 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , bao gồm các yêu cầu Limited Use.
        </p>
      </>
    ),
  },
  {
    title: "5. Lưu trữ và bảo mật",
    body: (
      <p>
        Dữ liệu được lưu trên máy chủ có kiểm soát truy cập, chỉ nhân viên có
        trách nhiệm mới được xem. Chúng tôi lưu thông tin trong thời gian cần
        thiết để phục vụ đơn hàng và theo quy định về lưu trữ chứng từ.
      </p>
    ),
  },
  {
    title: "6. Quyền của bạn",
    body: (
      <p>
        Bạn có thể yêu cầu xem, sửa hoặc xoá thông tin cá nhân của mình, hoặc
        rút lại sự đồng ý, bằng cách liên hệ với chúng tôi theo thông tin bên
        dưới.
      </p>
    ),
  },
  {
    title: "7. Liên hệ",
    body: (
      <p>
        {SITE.fullName} — Hotline:{" "}
        <a href={SITE.hotlineHref} className="text-brand-600 underline">
          {SITE.hotline}
        </a>{" "}
        — Email:{" "}
        <a href={`mailto:${SITE.email}`} className="text-brand-600 underline">
          {SITE.email}
        </a>
        .
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Chính sách"
        title="Chính sách bảo mật"
        description={`Cập nhật lần cuối: ${UPDATED}. Falco Express tôn trọng và bảo vệ thông tin cá nhân của khách hàng.`}
      />
      <section className="section">
        <div className="container-page max-w-3xl space-y-10 text-ink/75">
          {SECTIONS.map((s) => (
            <div key={s.title}>
              <h2 className="text-xl font-extrabold text-navy-900 sm:text-2xl">
                {s.title}
              </h2>
              <div className="mt-3 leading-relaxed">{s.body}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
