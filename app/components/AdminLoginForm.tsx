"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Terminal,
} from "lucide-react";
import { loginAdminAction, type LoginFormState } from "../actions/authActions";

const INITIAL_STATE: LoginFormState = {
  message: "",
};

/**
 * Email and password login form for the portfolio admin panel.
 */
export default function AdminLoginForm({
  isFirstTimeSetup,
}: {
  isFirstTimeSetup: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="admin-shell w-full max-w-sm rounded-2xl bg-[#09090D] border border-white/[0.08] p-8">
      <div className="flex items-center gap-2 font-mono font-bold text-base mb-6">
        <Terminal className="w-5 h-5 text-blue-400" />
        <span>
          umair<span className="text-blue-400">.admin</span>
        </span>
      </div>

      <h1 className="text-xl font-semibold mb-1">Admin Access</h1>
      <p className="text-xs text-zinc-400 mb-6">
        {isFirstTimeSetup
          ? "First-time setup: enter your email and ADMIN_PASSWORD from .env to save your hashed admin account."
          : "Sign in with your admin email and password."}
      </p>

      {state.message && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-3.5 py-2.5 text-xs text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.email ?? ""}
              placeholder="admin@example.com"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50"
            />
          </div>
          {state.errors?.email && (
            <p className="mt-1 text-xs text-red-400">{state.errors.email}</p>
          )}
        </div>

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
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="w-full rounded-xl bg-[#050508] border border-white/[0.08] pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {state.errors?.password && (
            <p className="mt-1 text-xs text-red-400">{state.errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black hover:bg-zinc-200 disabled:opacity-60 font-medium text-sm py-2.5 transition-colors"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
    </div>
  );
}
