import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { type VariantProps } from "class-variance-authority";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ArrowButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
} & VariantProps<typeof buttonVariants>;

export function ArrowButtonLink({
  href,
  children,
  variant = "default",
  size = "lg",
  className,
}: ArrowButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant, size }),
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
