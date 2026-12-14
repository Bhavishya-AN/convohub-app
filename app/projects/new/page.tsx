"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateProject } from "@/lib/queries";
import { Environment } from "@/lib/types";
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import Link from "next/link";

const ENV_OPTIONS: { value: Environment; label: string; desc: string }[] = [
  { value: "development", label: "Development", desc: "For local dev and testing" },
  { value: "staging", label: "Staging", desc: "Pre-production validation" },
  { value: "production", label: "Production", desc: "Live traffic" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const createProject = useCreateProject();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [envs, setEnvs] = useState<Environment[]>(["development"]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function validate() {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Project name is required";
    else if (name.trim().length < 2) errors.name = "Name must be at least 2 characters";
    else if (name.trim().length > 60) errors.name = "Name must be under 60 characters";
    if (envs.length === 0) errors.envs = "Select at least one environment";
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    setFieldErrors({});

    try {
      const project = await createProject.mutateAsync({ name: name.trim(), description: description.trim(), environments: envs });
      router.push(`/projects/${project.id}`);
    } catch {
      // error shown via createProject.isError
    }
  }

  function toggleEnv(env: Environment) {
    setEnvs((prev) =>
      prev.includes(env) ? prev.filter((e) => e !== env) : [...prev, env]
    );
    setFieldErrors((e) => ({ ...e, envs: "" }));
  }

  return (
    <div className="p-5 lg:p-7 xl:p-8 max-w-2xl mx-auto">
      <Link
        href="/projects"
        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-200 mb-6 transition-colors w-fit"
      >
        <ArrowLeft size={15} />
        Back to projects
      </Link>

      <div className="mb-7">
        <h1 className="text-xl font-bold text-white">Create a project</h1>
        <p className="text-sm text-gray-400 mt-0.5">Set up a new ConvoHub project to start building</p>
      </div>

      {/* Mutation error */}
      {createProject.isError && (
        <div className="mb-5 flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm text-red-400">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          {createProject.error?.message ?? "Failed to create project. Please try again."}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Project name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setFieldErrors((f) => ({ ...f, name: "" })); }}
            placeholder="e.g. Mobile Chat App"
            maxLength={60}
            className={`w-full bg-gray-900 border ${fieldErrors.name ? "border-red-500" : "border-gray-700"} rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors`}
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={11} />{fieldErrors.name}</p>
          )}
          <p className="mt-1 text-xs text-gray-500 text-right">{name.length}/60</p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project for?"
            rows={3}
            maxLength={200}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 resize-none transition-colors"
          />
          <p className="mt-1 text-xs text-gray-500 text-right">{description.length}/200</p>
        </div>

        {/* Environments */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Environments <span className="text-red-400">*</span>
          </label>
          <div className="space-y-2">
            {ENV_OPTIONS.map(({ value, label, desc }) => {
              const checked = envs.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleEnv(value)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-colors ${
                    checked
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-gray-700 bg-gray-900 hover:border-gray-600"
                  }`}
                >
                  <div className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${checked ? "bg-indigo-600 border-indigo-600" : "border-gray-600"}`}>
                    {checked && <CheckCircle size={12} className="text-white" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{label}</p>
                    <p className="text-xs text-gray-400">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
          {fieldErrors.envs && (
            <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={11} />{fieldErrors.envs}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={createProject.isPending}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {createProject.isPending ? (
            <><Loader2 size={15} className="animate-spin" /> Creating project…</>
          ) : (
            "Create project"
          )}
        </button>
      </form>
    </div>
  );
}
