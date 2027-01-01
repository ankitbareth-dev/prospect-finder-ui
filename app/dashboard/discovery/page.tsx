import ProtectedDashboard from "../protected-dashboard";
import Discovery from "./discovery";

export const metadata = { title: "Discovery | Prospect Finder" };

export default function DiscoveryPage() {
  return <ProtectedDashboard><Discovery /></ProtectedDashboard>;
}
