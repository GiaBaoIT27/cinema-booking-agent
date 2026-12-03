import { Clapperboard } from "lucide-react";

/** Logo chữ của dự án (không dùng logo thương hiệu của bên khác) */
export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EF4444] text-white">
        <Clapperboard size={20} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-black uppercase tracking-tight text-white">
          Cinema
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#EF4444]">
          Star
        </span>
      </span>
    </span>
  );
}
