import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Checkout Successful",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="container mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Payment Successful</h1>
      <p className="mt-4 text-muted-foreground">
        Thank you for your purchase! Your programme will be unlocked in your
        dashboard shortly.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
          Go to Dashboard
        </Link>
        <Link
          href="/programmes"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Browse Programmes
        </Link>
      </div>
    </div>
  );
}
