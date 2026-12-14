import { Project, DashboardStats } from "./types";

export const mockProjects: Project[] = [
  {
    id: "proj_01",
    name: "Mobile Chat App",
    description: "Customer support chat for iOS and Android",
    createdAt: "2026-11-01T10:00:00Z",
    environments: [
      { id: "env_01", name: "development", apiUrl: "https://dev.convohub.io/api/v1", createdAt: "2026-11-01T10:00:00Z", status: "active" },
      { id: "env_02", name: "staging", apiUrl: "https://staging.convohub.io/api/v1", createdAt: "2026-11-02T10:00:00Z", status: "active" },
      { id: "env_03", name: "production", apiUrl: "https://api.convohub.io/api/v1", createdAt: "2026-11-05T10:00:00Z", status: "active" },
    ],
    apiKeys: [
      { id: "key_01", name: "Dev Key", key: "ch_dev_sk_••••••••3a2f", environment: "development", createdAt: "2026-11-01T10:00:00Z", lastUsed: "2026-12-13T14:22:00Z", active: true },
      { id: "key_02", name: "Prod Key", key: "ch_live_sk_••••••••9b1c", environment: "production", createdAt: "2026-11-05T08:00:00Z", lastUsed: "2026-12-14T09:10:00Z", active: true },
    ],
    stats: {
      totalMessages: 48320,
      totalConversations: 1240,
      totalUsers: 892,
      apiCallsToday: 3410,
      failedApiCalls: 42,
      errorRate: 1.2,
      failedDeliveries: 18,
      avgLatencyMs: 143,
    },
  },
  {
    id: "proj_02",
    name: "Internal Team Hub",
    description: "Internal messaging for the engineering org",
    createdAt: "2026-11-15T09:00:00Z",
    environments: [
      { id: "env_04", name: "development", apiUrl: "https://dev.convohub.io/api/v1", createdAt: "2026-11-15T09:00:00Z", status: "active" },
      { id: "env_05", name: "production", apiUrl: "https://api.convohub.io/api/v1", createdAt: "2026-11-20T09:00:00Z", status: "active" },
    ],
    apiKeys: [
      { id: "key_03", name: "Dev Key", key: "ch_dev_sk_••••••••7d4e", environment: "development", createdAt: "2026-11-15T09:00:00Z", lastUsed: "2026-12-12T18:00:00Z", active: true },
    ],
    stats: {
      totalMessages: 12440,
      totalConversations: 320,
      totalUsers: 54,
      apiCallsToday: 820,
      failedApiCalls: 5,
      errorRate: 0.6,
      failedDeliveries: 2,
      avgLatencyMs: 98,
    },
  },
  {
    id: "proj_03",
    name: "E-commerce Support",
    description: "Live chat widget for online store",
    createdAt: "2026-12-01T11:00:00Z",
    environments: [
      { id: "env_06", name: "development", apiUrl: "https://dev.convohub.io/api/v1", createdAt: "2026-12-01T11:00:00Z", status: "active" },
    ],
    apiKeys: [],
    stats: {
      totalMessages: 290,
      totalConversations: 18,
      totalUsers: 12,
      apiCallsToday: 44,
      failedApiCalls: 3,
      errorRate: 6.8,
      failedDeliveries: 1,
      avgLatencyMs: 210,
    },
  },
];

export const mockDashboardStats: DashboardStats = {
  totalProjects: 3,
  totalMessages: 61050,
  totalApiCalls: 4274,
  activeUsers: 958,
  failedApiCalls: 50,
  errorRate: 1.17,
  failedDeliveries: 21,
  messagesChange: 12.4,
  apiCallsChange: 8.1,
  failuresChange: -3.2,
  usersChange: 5.7,
};
