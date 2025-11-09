import React from "react";

export default function StatCard({label, value, hint, icon}) {
  return (
    <div className="card px-5 py-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold">{value}</span>
          {hint && <span className="text-xs text-gray-400">{hint}</span>}
        </div>
      </div>
    </div>
  );
}
