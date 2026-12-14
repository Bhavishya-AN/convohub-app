import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchProjects,
  fetchProject,
  createProject,
  deleteProject,
  fetchApiKeys,
  createApiKey,
  revokeApiKey,
  fetchDashboardStats,
  fetchPlaygroundMessages,
  sendPlaygroundMessage,
} from "./api";
import { CreateProjectPayload } from "./types";

// --- Query keys ---
export const qk = {
  projects: ["projects"] as const,
  project: (id: string) => ["projects", id] as const,
  apiKeys: (id: string) => ["projects", id, "api-keys"] as const,
  dashboard: ["dashboard"] as const,
  playground: (id: string) => ["playground", id] as const,
};

// --- Queries ---
export function useDashboardStats() {
  return useQuery({
    queryKey: qk.dashboard,
    queryFn: fetchDashboardStats,
    staleTime: 30_000,
  });
}

export function useProjects() {
  return useQuery({
    queryKey: qk.projects,
    queryFn: fetchProjects,
    staleTime: 30_000,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: qk.project(id),
    queryFn: () => fetchProject(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useApiKeys(projectId: string) {
  return useQuery({
    queryKey: qk.apiKeys(projectId),
    queryFn: () => fetchApiKeys(projectId),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}

export function usePlaygroundMessages(projectId: string) {
  return useQuery({
    queryKey: qk.playground(projectId),
    queryFn: () => fetchPlaygroundMessages(projectId),
    enabled: !!projectId,
    staleTime: 0,
  });
}

// --- Mutations ---
export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => createProject(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.projects }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.projects }),
  });
}

export function useCreateApiKey(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; environment: string }) =>
      createApiKey(projectId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.apiKeys(projectId) }),
  });
}

export function useRevokeApiKey(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (keyId: string) => revokeApiKey(projectId, keyId),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.apiKeys(projectId) }),
  });
}

export function useSendPlaygroundMessage(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => sendPlaygroundMessage(projectId, content),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.playground(projectId) }),
  });
}
