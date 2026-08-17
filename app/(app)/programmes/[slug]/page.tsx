import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import CheckoutForm from "@/features/billing/components/checkout-form";
import ProgrammeContent from "@/features/programmes/components/programme-content";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProgrammeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "programmes",
    // Only show published content on the public site.
    draft: false,
    limit: 1,
    depth: 3,
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  const programme = docs[0];

  if (!programme) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{programme.title}</h1>
      <p className="mt-2 text-muted-foreground">
        {programme.price > 0 ? `$${programme.price.toFixed(2)}` : "Free"}
      </p>

      {programme.price > 0 && (
        <div className="mt-6">
          <CheckoutForm programmeId={programme.id} price={programme.price} />
        </div>
      )}

      <ProgrammeContent programmeId={programme.id} phases={programme.phases} />
    </div>
  );
}
