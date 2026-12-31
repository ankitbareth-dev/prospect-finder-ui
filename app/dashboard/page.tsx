import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "../session";

export const metadata = { title: "Dashboard | Prospect Finder" };

export default async function DashboardPage() {
  const status = await sessionStatus();
  if (status === "guest") redirect("/login");
  if (status === "unavailable") return <SessionError />;

  return <h1>Dashboard</h1>;
}
