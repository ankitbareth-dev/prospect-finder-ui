import Accounts from "./accounts/accounts";
import ProtectedDashboard from "./protected-dashboard";

export const metadata = { title: "Accounts | Prospect Finder" };

export default function DashboardPage() {
  return <ProtectedDashboard><Accounts /></ProtectedDashboard>;
}
