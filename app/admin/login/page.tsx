import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminLoginForm from "../../components/AdminLoginForm";
import { isAdminAuthenticated } from "../../lib/adminAuth";

async function LoginPageLoader() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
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
