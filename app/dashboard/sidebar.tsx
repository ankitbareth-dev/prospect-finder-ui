"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import LogoutButton from "./logout-button";

function subscribeToWidth(update: () => void) {
  const screen = window.matchMedia("(min-width: 640px)");
  screen.addEventListener("change", update);
  return () => screen.removeEventListener("change", update);
}

export default function Sidebar() {
  const wide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia("(min-width: 640px)").matches,
    () => true,
  );
  const pathname = usePathname();
  const [override, setExpanded] = useState<boolean>();
  const expanded = override ?? wide;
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
      <nav id="dashboard-nav" aria-label="Dashboard" className="grid gap-2">
        {[
          { href: "/dashboard", name: "Accounts", path: "M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l9 7 9-7" },
          { href: "/dashboard/prospects", name: "Prospects", path: "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 4q6 3 0 6m2 5q4 1 4 6" },
          { href: "/dashboard/discovery", name: "Discovery", path: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6M10 6v8M6 10h8" },
        ].map(({ href, name, path }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            aria-label={name} title={expanded ? undefined : name}
            className="flex h-12 items-center gap-3 overflow-hidden rounded-full px-3.5 font-medium hover:bg-sidebar-hover aria-[current=page]:bg-action aria-[current=page]:text-on-action motion-safe:transition-colors">
            <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
              <path d={path} />
            </svg>
            <span className={caption}>{name}</span>
          </Link>
        ))}
      </nav>
      <LogoutButton expanded={expanded} />
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={expanded}
        aria-controls="dashboard-nav"
        onClick={() => setExpanded(!expanded)}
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
