"use client";

import { useEffect } from "react";

/** Registers the admin service worker on /admin only. Never mounted on public pages. */
export function AdminServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (!window.location.pathname.startsWith("/admin")) return;
    void navigator.serviceWorker.register("/admin/sw.js", { scope: "/admin" }).catch(() => {});
  }, []);
  return null;
}
