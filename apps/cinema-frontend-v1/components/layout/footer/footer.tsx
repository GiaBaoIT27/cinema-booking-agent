import Link from "next/link";
import { BrandLogo } from "../brand-logo";
import { FooterBottom } from "./footer-bottom";
import { FooterColumn } from "./footer-column";

export function Footer() {
  return (
    <footer className="bg-[#080C15]">
      <div className="mx-auto max-w-277.5 px-5 pb-7">
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr_1.6fr] md:gap-10">
          <div className="col-span-2 space-y-3 md:col-span-1">
            <Link href="/" className="inline-block" aria-label="Cinema Star – Trang chủ">
              <BrandLogo />
            </Link>
            <p className="max-w-60 text-[12px] leading-relaxed text-[#858B96]">
              Đặt vé xem phim trực tuyến, chọn ghế theo thời gian thực và trò
              chuyện với trợ lý AI để đặt vé nhanh hơn.
            </p>
          </div>

          <FooterColumn
            title="Xem phim"
            links={[
              { label: "Phim đang chiếu", href: "/movies" },
              { label: "Lịch chiếu", href: "/showtimes" },
              { label: "Cụm rạp", href: "/cineplexes" },
            ]}
          />

          <FooterColumn
            title="Tài khoản"
            links={[
              { label: "Vé của tôi", href: "/user/tickets" },
              { label: "Giá vé", href: "/ticket-prices" },
              { label: "Mã giảm giá", href: "/promotions" },
            ]}
          />

          <FooterColumn
            title="Về dự án"
            items={[
              "Đồ án môn Dự án Công nghệ Thông tin",
              "Khoa Công nghệ Thông tin – Trường Đại học Tôn Đức Thắng",
              "Thanh toán thử nghiệm qua VNPay sandbox",
            ]}
          />
        </div>

        <FooterBottom />
      </div>
    </footer>
  );
}
