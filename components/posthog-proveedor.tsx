"use client";

import posthog from "posthog-js";
import { useEffect } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

// Inicia PostHog una vez (solo si hay clave). Con cuenta de Supabase identifica al usuario; sin cuenta queda anónimo.
export function PosthogProveedor({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const clave = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!clave || posthog.__loaded) return;
    posthog.init(clave, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      capture_pageview: true,
      person_profiles: "identified_only",
    });
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      clienteNavegador()
        .auth.getSession()
        .then(({ data }) => {
          if (data.session?.user) posthog.identify(data.session.user.id);
        })
        .catch(() => {});
    }
  }, []);
  return <>{children}</>;
}
