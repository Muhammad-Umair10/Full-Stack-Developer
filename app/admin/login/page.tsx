import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminLoginForm from "../../components/AdminLoginForm";
import { isAdminAuthenticated } from "../../lib/adminAuth";
import { isDatabaseConfigured, prisma } from "../../lib/prisma";

async function LoginPageLoader() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin");
  }

  let isFirstTimeSetup = false;
  if (isDatabaseConfigured()) {
    try {
      const count = await prisma.adminUser.count();
      isFirstTimeSetup = count === 0;
    } catch {
      isFirstTimeSetup = false;
    }
  }

  return <AdminLoginForm isFirstTimeSetup={isFirstTimeSetup} />;
}

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-[#030305] text-white flex items-center justify-center px-6">
      <Suspense
        fallback={
          <div className="w-full max-w-sm h-80 rounded-2xl bg-[#09090D] border border-white/[0.08] animate-pulse" />
        }
      >
        <LoginPageLoader />
      </Suspense>
    </main>
  );
}
