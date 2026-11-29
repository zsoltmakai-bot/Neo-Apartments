
"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (authError || !data.user) {
        throw new Error(authError?.message || "Login failed.");
      }

      const { data: admin, error: adminError } = await supabase
        .from("neo_admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        throw new Error("This account does not have administrator access.");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login">
      <div className="login-card">
        <div className="mb-10 flex justify-center">
          <a href="/" aria-label="Neo Apartments home"><Image
            src="/neo-logo.png"
            alt="Neo Apartments"
            width={320}
            height={240}
            className="login-logo dark-logo"
            priority
          /><Image src="/neo-logo-light.svg" width={320} height={110} alt="Neo Apartments" className="login-logo light-logo" /></a>
        </div>

        <h1 className="text-center font-sans text-3xl">
          Administration
        </h1>
        <p className="login-caption">
          Sign in to manage your website.
        </p>

        <form onSubmit={handleLogin} className="mt-10 space-y-6">
          <div>
            <label htmlFor="login-email" className="login-label">
              Email
            </label>
            <input
              id="login-email" type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="login-label">
              Password
            </label>
            <input
              id="login-password" type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="login-submit"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <a
          href="/"
          className="login-return"
        >
          Return to Website
        </a>
      </div>
    </main>
  );
}
