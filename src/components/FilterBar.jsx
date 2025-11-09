import React from "react";
import { Funnel, Search } from "lucide-react";

export default function FilterBar({
  search, setSearch,
  status, setStatus,
  priority, setPriority,
  category, setCategory
}) {
  return (
    <div className="card p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
      <div className="relative w-full md:w-1/3">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={18}/>
        <input
          value={search}
          onChange={e=>setSearch(e.target.value)}
          placeholder="Search complaints…"
          className="w-full pl-9 pr-3 py-2"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <select value={status} onChange={e=>setStatus(e.target.value)} className="pl-9 pr-3 py-2">
            <option value="">All Status</option>
            <option>Pending Approval</option>
            <option>Approved</option>
            <option>Assigned</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>Rejected</option>
          </select>
          <Funnel size={16} className="absolute left-2 top-2.5 text-gray-400"/>
        </div>
        <select value={priority} onChange={e=>setPriority(e.target.value)} className="py-2 px-3">
          <option value="">All Priorities</option>
          <option>SOS</option><option>Urgent</option><option>High</option>
          <option>Medium</option><option>Low</option>
        </select>
        <select value={category} onChange={e=>setCategory(e.target.value)} className="py-2 px-3">
          <option value="">All Categories</option>
          <option>Electrical</option><option>Civil</option><option>Pest</option>
          <option>Other</option>
        </select>
      </div>
    </div>
  );
}
