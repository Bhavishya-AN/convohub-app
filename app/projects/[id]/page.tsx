"use client";

import { useProject } from "@/lib/queries";
import MetricCard from "@/components/metric-card";
import { MetricCardSkeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import { MessageSquare, Zap, Users, XCircle, AlertTriangle, TrendingDown, Clock } from "lucide-react";

export default function ProjectOverviewPage({ params }: { params: { id: string } }) {
  const { data, isLoading, isError, error, refetch } = useProject(params.id);

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-screen-xl">
      {isLoading && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {[0, 1, 2, 3].map((i) => <MetricCardSkeleton key={i} />)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
            {[0, 1, 2].map((i) => <MetricCardSkeleton key={i} />)}
          </div>
        </div>
      )}

      {isError && (
        <ErrorState
          title="Failed to load project"
          message={error?.message}
          onRetry={() => refetch()}
        />
      )}

      {data && (
        <div className="space-y-6">
          {/* Success metrics */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Usage</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <MetricCard label="Total Messages" value={data.stats.totalMessages} icon={MessageSquare} sub="all time" />
              <MetricCard label="Conversations" value={data.stats.totalConversations} icon={MessageSquare} sub="all time" />
              <MetricCard label="Users" value={data.stats.totalUsers} icon={Users} sub="registered" />
              <MetricCard label="API Calls Today" value={data.stats.apiCallsToday} icon={Zap} sub="since midnight" />
            </div>
          </section>

          {/* Failure metrics */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Failures & Health</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <MetricCard label="Failed API Calls" value={data.stats.failedApiCalls} icon={XCircle} sub="today" />
              <MetricCard label="Error Rate" value={`${data.stats.errorRate}%`} icon={AlertTriangle} sub="of all calls" />
              <MetricCard label="Failed Deliveries" value={data.stats.failedDeliveries} icon={TrendingDown} sub="undelivered msgs" />
              <MetricCard label="Avg Latency" value={`${data.stats.avgLatencyMs}ms`} icon={Clock} sub="p50 response time" />
            </div>

            {data.stats.errorRate > 5 && (
              <div className="mt-3 flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-sm text-red-400">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                Error rate is above 5%. Check your API key configuration and endpoint health.
              </div>
            )}

            {data.stats.avgLatencyMs > 300 && (
              <div className="mt-2 flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 text-sm text-amber-400">
                <Clock size={15} className="mt-0.5 shrink-0" />
                High latency detected ({data.stats.avgLatencyMs}ms). Consider reviewing your network configuration.
              </div>
            )}
          </section>

          {/* Environments */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Environments</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.environments.length === 0 ? (
                <p className="text-sm text-gray-500 col-span-3">No environments configured.</p>
              ) : (
                data.environments.map((env) => (
                  <div key={env.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-white capitalize">{env.name}</span>
                      <span className={`text-xs rounded-full px-2 py-0.5 ${env.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-gray-700 text-gray-400"}`}>
                        {env.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-mono truncate">{env.apiUrl}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
