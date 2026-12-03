"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Vẽ mã QR ngay trên trình duyệt – mã vé không gửi ra dịch vụ bên ngoài. */
export function useQrDataUrl(value: string, size = 240): string | null {
  const [result, setResult] = useState<{ value: string; url: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, { width: size, margin: 1 })
      .then((url) => {
        if (!cancelled) setResult({ value, url });
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return result?.value === value ? result.url : null;
}

export function TicketQr({
  code,
  caption,
  size = 180,
}: {
  code: string;
  caption?: string;
  size?: number;
}) {
  const url = useQrDataUrl(code, size * 2);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="flex items-center justify-center rounded-xl bg-white p-3"
        style={{ width: size + 24, height: size + 24 }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh data URL tạo tại chỗ
          <img src={url} alt={`Mã QR vé ${code}`} width={size} height={size} />
        ) : (
          <span className="text-xs text-slate-500">Đang tạo mã QR…</span>
        )}
      </div>
      {caption && (
        <p className="text-sm font-bold text-white">{caption}</p>
      )}
      <p className="font-mono text-xs tracking-wider text-[#9CA3AF]">{code}</p>
    </div>
  );
}
