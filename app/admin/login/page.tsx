import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Lock, Terminal } from "lucide-react";
import { ADMIN_SESSION_COOKIE } from "../../lib/adminAuth";

async function loginAction(formData: FormData) {
  "use server";

  const password = String(formData.get("password") || "");
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!adminPassword || !sessionSecret) {
    redirect("/admin/login?error=config");
  }

  if (password === adminPassword) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, sessionSecret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    redirect("/admin");
  }

  redirect("/admin/login?error=1");
}

async function LoginCard({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="w-full max-w-sm rounded-2xl bg-[#09090D] border border-white/[0.08] p-8">
      <div className="flex items-center gap-2 font-mono font-bold text-base mb-6">
        <Terminal className="w-5 h-5 text-blue-400" />
        <span>
          umair<span className="text-blue-400">.admin</span>
        </span>
      </div>

      <h1 className="text-xl font-semibold mb-1">Admin Access</h1>
      <p className="text-xs text-zinc-400 mb-6">
        Enter your admin password to manage reviews, projects, and inquiries.
      </p>

      {params.error === "config" && (
        <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 px-3.5 py-2.5 text-xs text-amber-300">
          Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in your .env file first.
        </div>
      )}

      {params.error === "1" && (
        <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 px-3.5 py-2.5 text-xs text-red-300">
          Invalid password. Please try again.
        </div>
      )}

      <form action={loginAction} className="space-y-4">
        <div>
          <label
            htmlFor="password"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••••••"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-white text-black hover:bg-zinc-200 font-medium text-sm py-2.5 transition-colors"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#030305] text-white flex items-center justify-center px-6">
      <Suspense
        fallback={
          <div className="w-full max-w-sm h-72 rounded-2xl bg-[#09090D] border border-white/[0.08] animate-pulse" />
        }
      >
        <LoginCard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
