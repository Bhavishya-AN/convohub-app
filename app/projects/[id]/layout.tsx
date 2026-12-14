"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProject } from "@/lib/queries";
import { Skeleton } from "@/components/skeleton";
import { ArrowLeft } from "lucide-react";

const TABS = [
  { label: "Overview", slug: "" },
  { label: "API Keys", slug: "api-keys" },
  { label: "Environments", slug: "environments" },
  { label: "Playground", slug: "playground" },
];

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const { id } = params;
  const path = usePathname();
  const { data, isLoading } = useProject(id);

  function tabHref(slug: string) {
    return slug ? `/projects/${id}/${slug}` : `/projects/${id}`;
  }

  function isActive(slug: string) {
    const href = tabHref(slug);
    return slug === "" ? path === href : path.startsWith(href);
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top bar */}
      <div className="border-b border-gray-800 bg-gray-900/50 px-5 lg:px-7 xl:px-8 pt-5 pb-0">
        <Link
          href="/projects"
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 mb-3 w-fit transition-colors"
        >
          <ArrowLeft size={13} />
          Projects
        </Link>
        {isLoading ? (
          <div className="mb-4">
            <Skeleton className="h-6 w-48 mb-1" />
            <Skeleton className="h-3.5 w-72" />
          </div>
        ) : data ? (
          <div className="mb-4">
            <h1 className="text-lg font-bold text-white truncate">{data.name}</h1>
            <p className="text-xs text-gray-400 mt-0.5 truncate">{data.description || "No description"}</p>
          </div>
        ) : null}

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(({ label, slug }) => (
            <Link
              key={slug}
              href={tabHref(slug)}
              className={`px-3 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                isActive(slug)
                  ? "border-indigo-500 text-indigo-400"
                  : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Page content */}
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
