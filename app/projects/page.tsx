"use client";

import { useProjects, useDeleteProject } from "@/lib/queries";
import { ProjectCardSkeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import EmptyState from "@/components/empty-state";
import {
  FolderKanban,
  Plus,
  MessageSquare,
  Zap,
  XCircle,
  Trash2,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ProjectsPage() {
  const { data, isLoading, isError, error, refetch } = useProjects();
  const deleteProject = useDeleteProject();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await deleteProject.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-7 gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-white">Projects</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your ConvoHub projects</p>
        </div>
        <Link
          href="/projects/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
        >
          <Plus size={15} />
          New Project
        </Link>
      </div>

      {/* Mutation error */}
      {deleteProject.isError && (
        <div className="mb-4 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-sm text-red-400">
          <AlertTriangle size={14} className="shrink-0" />
          {deleteProject.error?.message ?? "Failed to delete project."}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => <ProjectCardSkeleton key={i} />)}
        </div>
      )}

      {/* Error */}
      {isError && (
        <ErrorState
          title="Failed to load projects"
          message={error?.message}
          onRetry={() => refetch()}
        />
      )}

      {/* Empty */}
      {!isLoading && !isError && data!.length === 0 && (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start sending messages via ConvoHub."
          action={{ label: "Create your first project", href: "/projects/new" }}
        />
      )}

      {/* List */}
      {!isLoading && !isError && data!.length > 0 && (
        <div className="space-y-4">
          {data!.map((project) => (
            <div
              key={project.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 min-w-0 mb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-semibold text-white truncate">{project.name}</h2>
                    <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full px-2 py-0.5 shrink-0">
                      {project.environments.length} env{project.environments.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1 truncate">{project.description || "No description"}</p>
                </div>
                <button
                  onClick={() => handleDelete(project.id, project.name)}
                  disabled={deletingId === project.id}
                  className="shrink-0 p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                  title="Delete project"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2 mb-4">
                {[
                  { label: "Messages", value: project.stats.totalMessages.toLocaleString(), icon: MessageSquare },
                  { label: "Conversations", value: project.stats.totalConversations.toLocaleString(), icon: MessageSquare },
                  { label: "Users", value: project.stats.totalUsers.toLocaleString(), icon: null },
                  { label: "API Calls", value: project.stats.apiCallsToday.toLocaleString(), icon: Zap },
                  { label: "Failed Calls", value: project.stats.failedApiCalls, red: true, icon: XCircle },
                  { label: "Error Rate", value: `${project.stats.errorRate}%`, red: project.stats.errorRate > 5, icon: null },
                ].map((s) => (
                  <div key={s.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1.5">{s.label}</p>
                    <p className={`text-sm font-bold ${(s as any).red ? "text-red-400" : "text-white"}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Error rate warning */}
              {project.stats.errorRate > 5 && (
                <div className="mb-3 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 text-xs text-red-400">
                  <AlertTriangle size={12} className="shrink-0" />
                  High error rate detected — review your API key and endpoint config.
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 text-xs font-medium rounded-lg transition-colors"
                >
                  Overview <ArrowRight size={12} />
                </Link>
                <Link
                  href={`/projects/${project.id}/api-keys`}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors"
                >
                  API Keys
                </Link>
                <Link
                  href={`/projects/${project.id}/environments`}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors"
                >
                  Environments
                </Link>
                <Link
                  href={`/projects/${project.id}/playground`}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors"
                >
                  Playground
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
