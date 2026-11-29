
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
    <main className="flex min-h-screen items-center justify-center bg-[#0b1019] px-5 text-[#f3e7d8]">
      <div className="w-full max-w-md border border-[#65a8ff]/20 bg-[#131e30] p-8 shadow-2xl sm:p-12">
        <div className="mb-10 flex justify-center">
          <Image
            src="/neo-logo.png"
            alt="Neo Apartments"
            width={320}
            height={240}
            className="h-44 w-auto object-contain"
            priority
          />
        </div>

        <h1 className="text-center font-sans text-3xl">
          Administration
        </h1>
        <p className="mt-3 text-center text-sm text-[#a99e90]">
          Sign in to manage your website.
        </p>

        <form onSubmit={handleLogin} className="mt-10 space-y-6">
          <div>
            <label className="mb-2 block text-xs uppercase tracking-widest text-[#65a8ff]">
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#65a8ff]/25 bg-[#0b1019] px-4 py-3 text-white outline-none focus:border-[#65a8ff]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs uppercase tracking-widest text-[#65a8ff]">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#65a8ff]/25 bg-[#0b1019] px-4 py-3 text-white outline-none focus:border-[#65a8ff]"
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
            className="w-full bg-[#65a8ff] px-5 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-[#edcda5] disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <a
          href="/"
          className="mt-9 block text-center text-xs text-[#a99e90] hover:text-[#65a8ff]"
        >
          Return to Website
        </a>
      </div>
    </main>
  );
}
