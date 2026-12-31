import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "../session";
import Sidebar from "./sidebar";

export default async function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  const status = await sessionStatus();
  if (status === "guest") redirect("/login");
  if (status === "unavailable") return <SessionError />;

  return (
    <div className="flex min-h-dvh bg-sidebar">
      <Sidebar />
      <main className="min-w-0 flex-1 rounded-l-3xl bg-workspace py-7 pr-3 pl-6 sm:px-8">
        {children}
      </main>
    </div>
  );
}
