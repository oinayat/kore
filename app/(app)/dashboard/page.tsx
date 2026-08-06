import Link from "next/link";

import { getPurchasedProgrammes } from "@/features/billing/access";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const programmes = user ? await getPurchasedProgrammes(user.id) : [];

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight">
        Welcome{user?.name ? `, ${user.name}` : ""}
      </h1>

      <h2 className="mt-10 text-lg font-semibold">Your Programmes</h2>

      {programmes.length === 0 ? (
        <div className="mt-4 rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">
            You haven&apos;t purchased any programmes yet.
          </p>
          <Link
            href="/programmes"
            className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
          >
            Browse Programmes
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {programmes.map((programme) => (
            <Link
              key={programme.id}
              href={`/dashboard/programmes/${programme.slug}`}
              className="group flex flex-col rounded-lg border border-border p-6 transition-colors hover:bg-accent"
            >
              <h3 className="text-lg font-semibold group-hover:underline">
                {programme.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Open programme
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
