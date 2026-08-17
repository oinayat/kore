import { notFound, redirect } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import { hasProgrammeAccess } from "@/features/billing/access";
import ProgrammeContent from "@/features/programmes/components/programme-content";
import { getCurrentUser } from "@/lib/auth/session";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const metadata = {
  title: "Programme",
};

/**
 * Member workout viewer. Requires an authenticated customer with a completed
 * purchase for the programme (server-side access check).
 */
export default async function DashboardProgrammePage({ params }: PageProps) {
  const { slug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    limit: 1,
    depth: 3,
    where: {
      slug: { equals: slug },
    },
  });

  const programme = docs[0];
  if (!programme) {
    notFound();
  }

  const hasAccess = await hasProgrammeAccess(user.id, programme.id);
  if (!hasAccess) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{programme.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Members area</p>
      <ProgrammeContent programmeId={programme.id} phases={programme.phases} />
    </div>
  );
}
