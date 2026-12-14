import { mockProjects, mockDashboardStats } from "./mock-data";
import { Project, DashboardStats, CreateProjectPayload, ApiKey, ChatMessage } from "./types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Projects ---
export async function fetchProjects(): Promise<Project[]> {
  await delay(800);
  return [...mockProjects];
}

export async function fetchProject(id: string): Promise<Project> {
  await delay(600);
  const project = mockProjects.find((p) => p.id === id);
  if (!project) throw new Error("Project not found");
  return { ...project };
}

export async function createProject(payload: CreateProjectPayload): Promise<Project> {
  await delay(1000);
  if (!payload.name.trim()) throw new Error("Project name is required");
  if (payload.environments.length === 0) throw new Error("Select at least one environment");
  const newProject: Project = {
    id: `proj_${Date.now()}`,
    name: payload.name.trim(),
    description: payload.description.trim(),
    createdAt: new Date().toISOString(),
    environments: payload.environments.map((env, i) => ({
      id: `env_new_${i}`,
      name: env,
      apiUrl: `https://${env === "production" ? "api" : env}.convohub.io/api/v1`,
      createdAt: new Date().toISOString(),
      status: "active" as const,
    })),
    apiKeys: [],
    stats: {
      totalMessages: 0,
      totalConversations: 0,
      totalUsers: 0,
      apiCallsToday: 0,
      failedApiCalls: 0,
      errorRate: 0,
      failedDeliveries: 0,
      avgLatencyMs: 0,
    },
  };
  mockProjects.push(newProject);
  return newProject;
}

export async function deleteProject(id: string): Promise<void> {
  await delay(600);
  const idx = mockProjects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Project not found");
  mockProjects.splice(idx, 1);
}

// --- API Keys ---
export async function fetchApiKeys(projectId: string): Promise<ApiKey[]> {
  await delay(600);
  const project = mockProjects.find((p) => p.id === projectId);
  if (!project) throw new Error("Project not found");
  return [...project.apiKeys];
}

export async function createApiKey(
  projectId: string,
  payload: { name: string; environment: string }
): Promise<ApiKey> {
  await delay(800);
  const project = mockProjects.find((p) => p.id === projectId);
  if (!project) throw new Error("Project not found");
  const newKey: ApiKey = {
    id: `key_${Date.now()}`,
    name: payload.name,
    key: `ch_${payload.environment === "production" ? "live" : "dev"}_sk_••••••••${Math.random().toString(36).slice(2, 6)}`,
    environment: payload.environment as ApiKey["environment"],
    createdAt: new Date().toISOString(),
    lastUsed: null,
    active: true,
  };
  project.apiKeys.push(newKey);
  return newKey;
}

export async function revokeApiKey(projectId: string, keyId: string): Promise<void> {
  await delay(600);
  const project = mockProjects.find((p) => p.id === projectId);
  if (!project) throw new Error("Project not found");
  const key = project.apiKeys.find((k) => k.id === keyId);
  if (!key) throw new Error("Key not found");
  key.active = false;
}

// --- Dashboard ---
export async function fetchDashboardStats(): Promise<DashboardStats> {
  await delay(700);
  return { ...mockDashboardStats };
}

// --- Playground ---
const playgroundHistory: ChatMessage[] = [];

export async function fetchPlaygroundMessages(projectId: string): Promise<ChatMessage[]> {
  await delay(400);
  return [...playgroundHistory];
}

export async function sendPlaygroundMessage(
  projectId: string,
  content: string
): Promise<ChatMessage> {
  await delay(600);
  const userMsg: ChatMessage = {
    id: `msg_${Date.now()}`,
    content,
    role: "user",
    createdAt: new Date().toISOString(),
  };
  playgroundHistory.push(userMsg);

  await delay(800);
  const replies = [
    "Hello! How can I help you today?",
    "Sure, I can assist with that.",
    "That's a great question. Let me look into it.",
    "Got it! I'll get back to you shortly.",
    "Thanks for reaching out to our support team.",
  ];
  const assistantMsg: ChatMessage = {
    id: `msg_${Date.now() + 1}`,
    content: replies[Math.floor(Math.random() * replies.length)],
    role: "assistant",
    createdAt: new Date().toISOString(),
  };
  playgroundHistory.push(assistantMsg);
  return assistantMsg;
}
