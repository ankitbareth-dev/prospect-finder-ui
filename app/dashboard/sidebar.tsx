"use client";

import Link from "next/link";
import { useState } from "react";
import LogoutButton from "./logout-button";

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);
  const label = expanded ? "Collapse sidebar" : "Expand sidebar";
  const caption = `whitespace-nowrap motion-safe:transition-opacity motion-safe:duration-150 ${expanded ? "opacity-100 motion-safe:delay-75" : "opacity-0"}`;

  return (
    <aside
      className={`relative flex shrink-0 flex-col gap-8 px-3 py-6 motion-safe:transition-[width] motion-safe:duration-250 motion-safe:ease-standard ${expanded ? "w-44 sm:w-56" : "w-[4.5rem]"}`}
    >
      <div className="flex items-center gap-2 overflow-hidden pl-2.5 font-semibold tracking-tight sm:text-lg">
        <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7 shrink-0" fill="none">
          <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
          <path d="M24 8 19 19 8 24l5-11Z" fill="currentColor" />
          <circle cx="16" cy="16" r="2" className="fill-sidebar" />
        </svg>
        <span className={caption}>Prospect Finder</span>
      </div>
      <nav id="dashboard-nav" aria-label="Dashboard">
        <Link
          href="/dashboard"
          aria-current="page"
          aria-label="Accounts"
          title={expanded ? undefined : "Accounts"}
          className="flex h-12 items-center gap-3 overflow-hidden rounded-full bg-action px-3.5 font-medium text-on-action hover:bg-action-hover motion-safe:transition-colors"
        >
          <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          <span className={caption}>Accounts</span>
        </Link>
      </nav>
      <LogoutButton expanded={expanded} />
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={expanded}
        aria-controls="dashboard-nav"
        onClick={() => setExpanded((current) => !current)}
        className="group absolute top-1/2 right-0 grid size-11 translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full"
      >
        <span className="grid size-8 place-items-center rounded-full border border-divider bg-workspace text-ink group-hover:bg-action motion-safe:transition-colors">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={`size-4 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-standard ${expanded ? "" : "rotate-180"}`}>
            <path d="m14 6-6 6 6 6" />
          </svg>
        </span>
      </button>
    </aside>
  );
}
