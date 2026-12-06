import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { SetupForm } from "@/components/admin/AuthForms";
import { userCount } from "@/lib/auth/users";

export const metadata: Metadata = {
  title: "Set up Origina Admin",
};

/*
 * Must be evaluated per request, never prerendered. Two reasons:
 *
 * 1. Correctness and security. The guard below asks whether an owner already
 *    exists. Prerendered, that question is answered once at build time and
 *    frozen — so a build run against an empty database would serve the owner-
 *    creation form indefinitely, leaving an unrestricted setup route live
 *    after initialization. Built against a populated one, setup becomes
 *    permanently unreachable.
 *
 * 2. Build resilience. `userCount()` ran at build time, so a DATABASE_URL that
 *    is set but unreachable or not yet migrated failed the whole build:
 *    "Export encountered an error on /admin/(auth)/setup/page". On Vercel,
 *    DATABASE_URL is present during the build, so a database that is briefly
 *    unavailable took the deployment down with it.
 */
export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  if (!process.env.DATABASE_URL) {
    redirect("/admin/login");
  }

  if ((await userCount()) > 0) {
    redirect("/admin/login");
  }

  return (
    <main className="login-card">
      <div className="login-logo">
        <Image src="/img/brand/origina-mark.png" alt="Origina" width={40} height={40} />
      </div>
      <h1>Create the owner account</h1>
      <p>This first account controls users and site content.</p>
      <SetupForm />
    </main>
  );
}
