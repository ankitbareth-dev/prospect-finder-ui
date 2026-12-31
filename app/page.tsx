import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "./session";

export default async function Home() {
  const status = await sessionStatus();
  if (status === "unavailable") return <SessionError />;
  redirect(status === "authenticated" ? "/dashboard" : "/login");
}
