"use client";

import { useDashboardStats, useProjects } from "@/lib/queries";
import MetricCard from "@/components/metric-card";
import { MetricCardSkeleton, ProjectCardSkeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import EmptyState from "@/components/empty-state";
import {
  MessageSquare,
  Zap,
  Users,
  FolderKanban,
  AlertTriangle,
  XCircle,
  TrendingDown,
  ArrowRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export default function DashboardPage() {
  const stats = useDashboardStats();
  const projects = useProjects();

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">Overview of your ConvoHub usage</p>
      </div>

      {/* Success metrics */}
      <section className="mb-8">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Performance</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {stats.isLoading ? (
            [0, 1, 2, 3].map((i) => <MetricCardSkeleton key={i} />)
          ) : stats.isError ? (
            <div className="col-span-4">
              <ErrorState
                title="Failed to load stats"
                message={stats.error?.message ?? "Could not fetch dashboard metrics."}
                onRetry={() => stats.refetch()}
              />
            </div>
          ) : (
            <>
              <MetricCard
                label="Total Messages"
                value={stats.data!.totalMessages}
                icon={MessageSquare}
                change={stats.data!.messagesChange}
                sub="vs last 30 days"
              />
              <MetricCard
                label="API Calls Today"
                value={stats.data!.totalApiCalls}
                icon={Zap}
                change={stats.data!.apiCallsChange}
                sub="vs yesterday"
              />
              <MetricCard
                label="Active Users"
                value={stats.data!.activeUsers}
                icon={Users}
                change={stats.data!.usersChange}
                sub="vs last week"
              />
              <MetricCard
                label="Total Projects"
                value={stats.data!.totalProjects}
                icon={FolderKanban}
                sub="across all envs"
              />
            </>
          )}
        </div>
      </section>

      {/* Failure stats */}
      <section className="mb-8">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Failures & Errors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
          {stats.isLoading ? (
            [0, 1, 2].map((i) => <MetricCardSkeleton key={i} />)
          ) : stats.isError ? null : (
            <>
              <MetricCard
                label="Failed API Calls"
                value={stats.data!.failedApiCalls}
                icon={XCircle}
                change={stats.data!.failuresChange}
                sub="today"
              />
              <MetricCard
                label="Error Rate"
                value={`${stats.data!.errorRate}%`}
                icon={AlertTriangle}
                sub="of all API calls"
              />
              <MetricCard
                label="Failed Deliveries"
                value={stats.data!.failedDeliveries}
                icon={TrendingDown}
                sub="messages undelivered"
              />
            </>
          )}
        </div>
        {!stats.isLoading && !stats.isError && stats.data!.errorRate > 5 && (
          <div className="mt-3 flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-sm text-red-400">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
            <span>Error rate is above 5% — check your project logs for details.</span>
          </div>
        )}
      </section>

      {/* Recent projects */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Projects</h2>
          <Link href="/projects" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {projects.isLoading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => <ProjectCardSkeleton key={i} />)}
          </div>
        ) : projects.isError ? (
          <ErrorState
            title="Failed to load projects"
            message={projects.error?.message}
            onRetry={() => projects.refetch()}
          />
        ) : projects.data!.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first project to start sending messages."
            action={{ label: "Create Project", href: "/projects/new" }}
          />
        ) : (
          <div className="space-y-3">
            {projects.data!.slice(0, 3).map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors group"
              >
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">{project.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{project.description}</p>
                  </div>
                  <span className="shrink-0 text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full px-2 py-0.5">
                    {project.environments.length} env{project.environments.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                  {[
                    { label: "Messages", value: project.stats.totalMessages.toLocaleString() },
                    { label: "API Calls", value: project.stats.apiCallsToday.toLocaleString() },
                    { label: "Failed", value: project.stats.failedApiCalls, red: true },
                    { label: "Error Rate", value: `${project.stats.errorRate}%`, red: project.stats.errorRate > 5 },
                  ].map((s) => (
                    <div key={s.label} className="bg-gray-800 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                      <p className={`text-sm font-semibold ${s.red ? "text-red-400" : "text-white"}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
