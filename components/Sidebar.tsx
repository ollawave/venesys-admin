"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { label: "문의 관리", href: "/" },
  { label: "SNS 관리", href: "/sns" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-52 bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-bold">VENESYS Admin</h1>
      </div>
      <nav className="flex-1 py-2">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-4 py-3 text-sm transition ${
              pathname === item.href
                ? "bg-blue-50 text-blue-600 font-semibold border-r-2 border-blue-600"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
