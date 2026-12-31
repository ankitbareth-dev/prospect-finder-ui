import ProtectedDashboard from "../protected-dashboard";
import Prospects from "./prospects";

export const metadata = { title: "Prospects | Prospect Finder" };

export default function ProspectPage() {
  return <ProtectedDashboard><Prospects /></ProtectedDashboard>;
}
