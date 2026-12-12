"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { sendAnalytics } from "@/shared/api/public-api";

function sanitizedReferrer(): string | null {
  if (!document.referrer) return null;

  try {
    const referrer = new URL(document.referrer);
    return `${referrer.origin}${referrer.pathname}`.slice(0, 1024);
  } catch {
    return null;
  }
}

function viewportClass(): "mobile" | "tablet" | "desktop" {
  if (window.innerWidth < 640) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

export function NotFoundDetails() {
  const pathname = usePathname();

  useEffect(() => {
    sendAnalytics("/api/v1/route-misses", {
      requestedPath: pathname,
      referrer: sanitizedReferrer(),
      locale: navigator.language?.slice(0, 35) || null,
      viewportClass: viewportClass(),
    });
  }, [pathname]);

  return (
    <p className="mt-2 max-w-md break-all font-mono text-xs text-zinc-400 dark:text-zinc-500">
      {pathname}
    </p>
  );
}
