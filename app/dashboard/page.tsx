import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "../session";
import LogoutButton from "./logout-button";

export const metadata = { title: "Dashboard | Prospect Finder" };

export default async function DashboardPage() {
  const status = await sessionStatus();
  if (status === "guest") redirect("/login");
  if (status === "unavailable") return <SessionError />;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-divider bg-surface px-4 py-3 sm:px-8">
      <h1 className="flex items-center gap-2 text-identity tracking-tight sm:gap-3 sm:text-lg">
        <svg aria-hidden="true" viewBox="0 0 32 32"
          className="size-8 rounded-control bg-action p-1.5 text-on-action sm:size-9" fill="none">
          <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
          <path d="M24 8 19 19 8 24l5-11Z" fill="currentColor" />
          <circle cx="16" cy="16" r="2" className="fill-action" />
        </svg>
        Prospect Finder
      </h1>
      <LogoutButton />
    </header>
  );
}
