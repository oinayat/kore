import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

type ArrowButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export function ArrowButtonLink({
  href,
  children,
  className,
}: ArrowButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size: "lg" }),
        "group uppercase",
        className,
      )}
    >
      {children}
      <ArrowRightIcon
        data-icon="inline-end"
        className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1"
      />
    </Link>
  );
}
