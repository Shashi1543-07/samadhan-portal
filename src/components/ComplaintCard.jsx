import React from "react";
import { Camera, Video, Home, User, Clock } from "lucide-react";
import { StatusBadge, PriorityBadge } from "./Badges";

export default function ComplaintCard({ c, right, onPhoto, onVideo }) {
  const ts = c.createdAt?.toDate ? c.createdAt.toDate().toLocaleString() : "—";
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-[--ink-1] font-semibold">{c.category || "Issue"}</h3>
            <StatusBadge status={c.status}/>
            <PriorityBadge priority={c.priority}/>
            {c.emergency && <span className="badge sos">EMERGENCY</span>}
          </div>
          <p className="text-[--ink-2] text-sm leading-relaxed">{c.description}</p>
          <div className="text-xs text-[--ink-3] space-y-1">
            <p className="flex items-center gap-1"><User size={14}/>{c.createdByName || "Unknown"}</p>
            <p className="flex items-center gap-1"><Home size={14}/>{c.hostelName || "N/A"} • Room {c.roomNumber || "—"}</p>
            <p className="flex items-center gap-1"><Clock size={14}/>{ts}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm pt-1">
            {c.imageLink && (
              <a className="text-[--brand-blue] flex items-center gap-1" href={c.imageLink} target="_blank" rel="noreferrer"><Camera size={14}/> View Photo</a>
            )}
            {c.videoLink && (
              <a className="text-[--brand-blue] flex items-center gap-1" href={c.videoLink} target="_blank" rel="noreferrer"><Video size={14}/> View Video</a>
            )}
          </div>
        </div>
        {right}
      </div>
    </div>
  );
}
