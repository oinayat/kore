import { ButtonLink } from "@/components/ui/button-link";

export const metadata = {
  title: "Page not found",
};

/**
 * Global 404 for the public site. Rendered whenever `notFound()` is thrown
 * (missing CMS page, unknown programme slug, or an unauthorized programme)
 * or a route doesn't match. Styled to match the Kore brand with clear
 * recovery actions rather than a default error screen.
 */
export default function NotFound() {
  return (
    <div className="container mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight">
        Page not found
      </h1>
      <p className="mt-4 text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist, may have been
        moved, or you don&apos;t have access to it.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/" size="lg">
          Go to homepage
        </ButtonLink>
        <ButtonLink href="/programmes" variant="outline" size="lg">
          Browse programmes
        </ButtonLink>
      </div>
    </div>
  );
}
