import Link from "next/link";

interface FooterColumnProps {
  title: string;
  /** Dòng chữ thường */
  items?: string[];
  /** Dòng có liên kết tới trang trong web */
  links?: { label: string; href: string }[];
}

export function FooterColumn({ title, items = [], links = [] }: FooterColumnProps) {
  return (
    <div>
      <h3 className="mb-3 text-[14px] font-bold uppercase text-white">
        {title}
      </h3>

      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href} className="text-[12px] leading-[1.4]">
            <Link href={l.href} className="text-[#858B96] transition hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
        {items.map((item) => (
          <li key={item} className="text-[12px] leading-[1.4] text-[#858B96]">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
