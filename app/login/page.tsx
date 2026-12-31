import { redirect } from "next/navigation";
import { sessionStatus, SessionError } from "../session";
import styles from "./login.module.css";
import LoginForm from "./login-form";

export const metadata = { title: "Sign in | Prospect Finder" };

function DiscoveryMap() {
  return (
    <div aria-hidden="true" className="relative hidden self-stretch overflow-hidden rounded-dialog bg-action-pressed text-selected md:block">
      <svg className="absolute inset-0 size-full" viewBox="0 0 640 880" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" stroke="currentColor" opacity=".14" />
            <path d="M37 40h6m-3-3v6" stroke="currentColor" opacity=".45" />
          </pattern>
          <path id="contour" d="M-185 0C-167-98-91-94-41-151S108-190 141-103S231-18 174 68S67 100 16 151S-114 162-131 95S-199 72-185 0Z" />
        </defs>
        <path fill="url(#grid)" d="M0 0H640V880H0Z" />
        {[[32,78,18],[615,780,32],[408,340,-32]].map(([x,y,angle], group) => (
          <g key={group} transform={`translate(${x} ${y}) rotate(${angle})`} stroke="currentColor">
            {Array.from({ length: group === 2 ? 16 : 30 }, (_, i) => (
              <use key={i} href="#contour" transform={`scale(${0.08+i*0.066}) rotate(${i*1.1})`}
                vectorEffect="non-scaling-stroke" strokeWidth={0.85/(0.08+i*0.066)}
                opacity={i % 5 === 0 ? 0.32 : 0.16} />
            ))}
          </g>
        ))}
        <path d="M-10 759Q116 759 163 625C210 491 326 591 408 340" stroke="currentColor" strokeWidth="2" strokeDasharray="4 7" strokeLinecap="round" />
        <circle cx="163" cy="625" r="7" className="fill-action-pressed" stroke="currentColor" strokeWidth="3"/>
        <g transform="translate(408 340)" stroke="currentColor">
          <circle r="60" opacity=".45"/>
          <circle r="41" fill="currentColor" fillOpacity=".12"/>
          <path d="M-72 0h42M30 0h42M0-72v42M0 30v42"/>
          <circle r="14" className="fill-action-pressed" strokeWidth="2"/>
          <circle r="6" fill="currentColor"/>
        </g>
      </svg>
    </div>
  );
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const status = await sessionStatus();
  if (status === "authenticated") redirect("/dashboard");
  if (status === "unavailable") return <SessionError />;

  return (
    <main className="grid min-h-dvh items-center bg-surface px-6 py-8 md:grid-cols-[minmax(25rem,45%)_1fr] md:p-4">
      <section
        aria-labelledby="product-name"
        className={`${styles.panel} mx-auto w-full max-w-[21rem] py-6`}
      >
        <h1 id="product-name" className="flex items-center gap-3 text-title tracking-tight">
          <svg aria-hidden="true" viewBox="0 0 32 32"
            className="size-9 rounded-dialog bg-action p-1.5 text-on-action" fill="none">
            <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
            <g className={styles.needle}>
              <path d="M24 8 19 19 8 24l5-11Z" fill="currentColor" />
              <circle cx="16" cy="16" r="2" className="fill-action" />
            </g>
          </svg>
          Prospect Finder
        </h1>
        {(await searchParams).logout === "unconfirmed" && (
          <p role="alert" className="mt-5 rounded-control bg-warning-subtle p-3 text-warning">
            You are signed out on this browser, but the server session may still be active.
          </p>
        )}
        <LoginForm />
      </section>
      <DiscoveryMap />
    </main>
  );
}
