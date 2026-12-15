import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminShell from "../../components/admin/AdminShell";
import { logoutAdminAction } from "../../actions/authActions";
import { getAdminSession } from "../../lib/adminAuth";
import { getAdminNavCounts } from "../../lib/adminData";

async function AdminCmsShell({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const counts = await getAdminNavCounts();

  return (
    <AdminShell
      currentAdmin={{ email: session.email }}
      counts={counts}
      logoutAction={logoutAdminAction}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminCmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#030305] text-sm text-zinc-400">
          Loading admin...
        </div>
      }
    >
      <AdminCmsShell>{children}</AdminCmsShell>
    </Suspense>
  );
}
