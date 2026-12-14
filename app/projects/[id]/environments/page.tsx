"use client";

import { useProject } from "@/lib/queries";
import { Skeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import EmptyState from "@/components/empty-state";
import { Layers, Copy, CheckCheck, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { Environment } from "@/lib/types";

const ENV_COLORS: Record<Environment, string> = {
  development: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  staging: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  production: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
};

export default function EnvironmentsPage({ params }: { params: { id: string } }) {
  const { data, isLoading, isError, error, refetch } = useProject(params.id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function copyUrl(id: string, url: string) {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-screen-xl">
      <div className="mb-6">
        <h2 className="text-base font-bold text-white">Environments</h2>
        <p className="text-xs text-gray-400 mt-0.5">Each environment has its own API endpoint</p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-3.5 w-16 rounded-full" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && <ErrorState title="Failed to load environments" message={error?.message} onRetry={() => refetch()} />}

      {/* Empty */}
      {!isLoading && !isError && data!.environments.length === 0 && (
        <EmptyState
          icon={Layers}
          title="No environments"
          description="This project has no environments configured. Add one when creating or editing the project."
        />
      )}

      {/* Cards */}
      {!isLoading && !isError && data!.environments.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data!.environments.map((env) => (
            <div key={env.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-white capitalize">{env.name}</span>
                <span className={`text-xs rounded-full px-2 py-0.5 border ${ENV_COLORS[env.name]} capitalize`}>
                  {env.name}
                </span>
              </div>

              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-gray-400">Status</span>
                <span className={`flex items-center gap-1 text-xs font-medium ${env.status === "active" ? "text-emerald-400" : "text-gray-500"}`}>
                  {env.status === "active"
                    ? <><CheckCircle size={11} /> Active</>
                    : <><XCircle size={11} /> Inactive</>}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1.5">Base URL</p>
                <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
                  <code className="text-xs text-gray-300 font-mono flex-1 truncate">{env.apiUrl}</code>
                  <button
                    onClick={() => copyUrl(env.id, env.apiUrl)}
                    className="text-gray-500 hover:text-indigo-400 transition-colors shrink-0"
                    title="Copy URL"
                  >
                    {copiedId === env.id ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  </button>
                </div>
              </div>

              <p className="text-xs text-gray-600 mt-3">
                Created {new Date(env.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Info box */}
      {!isLoading && !isError && data && (
        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-white mb-2">Using environments</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Use the base URL for each environment when initializing the ConvoHub SDK. Each environment has isolated data — messages sent in development won&apos;t appear in production.
          </p>
          <div className="mt-3 bg-gray-800 rounded-lg p-3 font-mono text-xs text-gray-300 overflow-x-auto">
            <span className="text-indigo-400">const</span> client = <span className="text-indigo-400">new</span> ConvoHub&#40;&#123;<br />
            &nbsp;&nbsp;apiKey: <span className="text-emerald-400">&quot;ch_live_sk_…&quot;</span>,<br />
            &nbsp;&nbsp;baseUrl: <span className="text-emerald-400">&quot;{data.environments[0]?.apiUrl ?? "https://api.convohub.io/api/v1"}&quot;</span>,<br />
            &#125;&#41;;
          </div>
        </div>
      )}
    </div>
  );
}
