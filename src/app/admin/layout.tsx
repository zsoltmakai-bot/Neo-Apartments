
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    let cancelled = false;

    async function checkAdmin() {
      if (isLoginPage) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      setAuthorized(false);

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error("Not authenticated");
        }

        const { data: admin, error: adminError } =
          await supabase
            .from("neo_admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .maybeSingle();

        if (adminError || !admin) {
          throw new Error("Not authorized");
        }

        if (!cancelled) {
          setAuthorized(true);
        }
      } catch {
        if (!cancelled) {
          setAuthorized(false);
          router.replace("/admin/login");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    checkAdmin();

    return () => {
      cancelled = true;
    };
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#111111]">
        <div className="text-center">
          <h1 className="font-sans text-5xl text-[#89BEFF]">
            Neo
          </h1>

          <p className="mt-5 text-xs uppercase tracking-[0.25em] text-[#BCD1E9]">
            Verifying Administrator Access
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
