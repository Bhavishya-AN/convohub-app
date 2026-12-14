"use client";

import { useState } from "react";
import { useApiKeys, useCreateApiKey, useRevokeApiKey } from "@/lib/queries";
import { TableRowSkeleton } from "@/components/skeleton";
import ErrorState from "@/components/error-state";
import EmptyState from "@/components/empty-state";
import { Key, Plus, Loader2, AlertTriangle, Copy, CheckCheck, XCircle } from "lucide-react";
import { Environment } from "@/lib/types";

const ENV_OPTIONS: Environment[] = ["development", "staging", "production"];

function EnvBadge({ env }: { env: Environment }) {
  const colors: Record<Environment, string> = {
    development: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    staging: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    production: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  };
  return (
    <span className={`text-xs rounded-full px-2 py-0.5 border ${colors[env]} capitalize`}>{env}</span>
  );
}

export default function ApiKeysPage({ params }: { params: { id: string } }) {
  const { data, isLoading, isError, error, refetch } = useApiKeys(params.id);
  const createKey = useCreateApiKey(params.id);
  const revokeKey = useRevokeApiKey(params.id);

  const [showForm, setShowForm] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [keyEnv, setKeyEnv] = useState<Environment>("development");
  const [formError, setFormError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!keyName.trim()) { setFormError("Key name is required"); return; }
    setFormError("");
    try {
      await createKey.mutateAsync({ name: keyName.trim(), environment: keyEnv });
      setKeyName("");
      setShowForm(false);
    } catch {
      // shown via createKey.isError
    }
  }

  async function handleRevoke(keyId: string) {
    if (!confirm("Revoke this API key? Apps using it will stop working immediately.")) return;
    setRevokingId(keyId);
    try {
      await revokeKey.mutateAsync(keyId);
    } finally {
      setRevokingId(null);
    }
  }

  function copyKey(id: string, key: string) {
    navigator.clipboard.writeText(key).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-screen-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-white">API Keys</h2>
          <p className="text-xs text-gray-400 mt-0.5">Keys used to authenticate API requests</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
        >
          <Plus size={14} />
          New Key
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="mb-5 bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-white">Create new API key</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Key name <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={keyName}
                onChange={(e) => { setKeyName(e.target.value); setFormError(""); }}
                placeholder="e.g. iOS Production Key"
                className={`w-full bg-gray-800 border ${formError ? "border-red-500" : "border-gray-700"} rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors`}
              />
              {formError && <p className="mt-1 text-xs text-red-400">{formError}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Environment</label>
              <select
                value={keyEnv}
                onChange={(e) => setKeyEnv(e.target.value as Environment)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-colors"
              >
                {ENV_OPTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
          {createKey.isError && (
            <p className="text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={11} />{createKey.error?.message}</p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={createKey.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {createKey.isPending ? <><Loader2 size={13} className="animate-spin" /> Creating…</> : "Create key"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Revoke error */}
      {revokeKey.isError && (
        <div className="mb-4 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-sm text-red-400">
          <AlertTriangle size={13} className="shrink-0" />
          {revokeKey.error?.message ?? "Failed to revoke key."}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <tbody><TableRowSkeleton cols={5} /><TableRowSkeleton cols={5} /><TableRowSkeleton cols={5} /></tbody>
          </table>
        </div>
      )}

      {/* Error */}
      {isError && <ErrorState title="Failed to load API keys" message={error?.message} onRetry={() => refetch()} />}

      {/* Empty */}
      {!isLoading && !isError && data!.length === 0 && (
        <EmptyState
          icon={Key}
          title="No API keys"
          description="Create an API key to start authenticating requests to your project."
          action={{ label: "Create your first key", onClick: () => setShowForm(true) }}
        />
      )}

      {/* Table */}
      {!isLoading && !isError && data!.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  {["Name", "Key", "Environment", "Last Used", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data!.map((key) => (
                  <tr key={key.id} className={`border-b border-gray-800 last:border-0 ${!key.active ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3 font-medium text-white whitespace-nowrap">{key.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <code className="text-xs text-gray-300 font-mono bg-gray-800 px-2 py-1 rounded truncate max-w-[180px]">{key.key}</code>
                        <button
                          onClick={() => copyKey(key.id, key.key)}
                          className="text-gray-500 hover:text-indigo-400 transition-colors shrink-0"
                          title="Copy key"
                        >
                          {copiedId === key.id ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap"><EnvBadge env={key.environment} /></td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {key.active ? (
                        <button
                          onClick={() => handleRevoke(key.id)}
                          disabled={revokingId === key.id}
                          className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 disabled:opacity-40 transition-colors"
                        >
                          {revokingId === key.id ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
                          Revoke
                        </button>
                      ) : (
                        <span className="text-xs text-gray-500">Revoked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
