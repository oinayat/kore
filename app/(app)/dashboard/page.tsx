import { getCurrentUser } from "@/lib/auth/session";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight">
        Welcome{user?.name ? `, ${user.name}` : ""}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your purchased programmes and account details will appear here.
      </p>
    </div>
  );
}
