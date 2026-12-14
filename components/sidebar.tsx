"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  Zap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
];

export default function Sidebar() {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-56 xl:w-60"
      } shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col h-screen sticky top-0 transition-all duration-200`}
    >
      {/* Logo */}
      <div className={`px-3 py-4 border-b border-gray-800 flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
          <Zap size={15} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-white text-sm tracking-wide truncate">ConvoHub</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                collapsed ? "justify-center" : ""
              } ${
                active
                  ? "bg-indigo-600/20 text-indigo-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="mx-2 mb-2 flex items-center justify-center gap-2 py-2 px-2.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors text-xs"
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={15} /> : (
          <>
            <ChevronLeft size={15} />
            <span>Collapse</span>
          </>
        )}
      </button>

      {/* User */}
      <div className={`px-3 py-3 border-t border-gray-800 flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
        <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
          B
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">Bhavishya-AN</p>
            <p className="text-xs text-gray-500 truncate">Free Plan</p>
          </div>
        )}
      </div>
    </aside>
  );
}
