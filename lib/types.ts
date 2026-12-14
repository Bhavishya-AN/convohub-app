export type Environment = "development" | "staging" | "production";

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  environment: Environment;
  createdAt: string;
  lastUsed: string | null;
  active: boolean;
}

export interface ProjectEnvironment {
  id: string;
  name: Environment;
  apiUrl: string;
  createdAt: string;
  status: "active" | "inactive";
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  environments: ProjectEnvironment[];
  apiKeys: ApiKey[];
  stats: {
    totalMessages: number;
    totalConversations: number;
    totalUsers: number;
    apiCallsToday: number;
    failedApiCalls: number;
    errorRate: number;
    failedDeliveries: number;
    avgLatencyMs: number;
  };
}

export interface DashboardStats {
  totalProjects: number;
  totalMessages: number;
  totalApiCalls: number;
  activeUsers: number;
  failedApiCalls: number;
  errorRate: number;
  failedDeliveries: number;
  messagesChange: number;
  apiCallsChange: number;
  failuresChange: number;
  usersChange: number;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant";
  createdAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description: string;
  environments: Environment[];
}
