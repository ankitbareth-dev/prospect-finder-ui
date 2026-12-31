import Accounts from "./accounts/accounts";
import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "../session";
import Sidebar from "./sidebar";


export const metadata = { title: "Accounts | Prospect Finder" };

export default async function DashboardPage() {
  const status = await sessionStatus();
  if (status === "guest") redirect("/login");
  if (status === "unavailable") return <SessionError />;

  return (
    <div className="flex min-h-dvh bg-sidebar">
      <Sidebar />
      <main className="min-w-0 flex-1 rounded-l-3xl bg-workspace px-4 py-7 sm:px-8">
        <Accounts />
      </main>
    </div>
  );
}
