import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  change?: number;
  sub?: string;
}

export default function MetricCard({ label, value, icon: Icon, change, sub }: MetricCardProps) {
  const positive = change !== undefined && change >= 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">
          <Icon size={15} className="text-indigo-400" />
        </div>
      </div>
      <p className="text-2xl font-bold text-white">{typeof value === "number" ? value.toLocaleString() : value}</p>
      {(change !== undefined || sub) && (
        <div className="mt-2 flex items-center gap-1.5">
          {change !== undefined && (
            <>
              {positive ? (
                <TrendingUp size={13} className="text-emerald-400" />
              ) : (
                <TrendingDown size={13} className="text-red-400" />
              )}
              <span className={`text-xs font-medium ${positive ? "text-emerald-400" : "text-red-400"}`}>
                {positive ? "+" : ""}{change}%
              </span>
            </>
          )}
          {sub && <span className="text-xs text-gray-500">{sub}</span>}
        </div>
      )}
    </div>
  );
}
