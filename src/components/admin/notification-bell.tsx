"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import {
  type AdminNotificationFeed,
  listAdminNotificationsAction,
  markAdminNotificationReadAction,
  markAllAdminNotificationsReadAction,
} from "@/features/notifications/actions/inbox";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

function whenLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-ZA", {
    timeZone: "Africa/Johannesburg",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function AdminNotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [feed, setFeed] = React.useState<AdminNotificationFeed>({
    items: [],
    unread: 0,
    ready: true,
  });
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const refresh = React.useCallback(() => {
    void listAdminNotificationsAction()
      .then(setFeed)
      .catch(() => setFeed({ items: [], unread: 0, ready: false }));
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function openItem(id: string) {
    await markAdminNotificationReadAction(id);
    refresh();
  }

  async function markAll() {
    await markAllAdminNotificationsReadAction();
    refresh();
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={feed.unread ? `Notifications, ${feed.unread} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) refresh();
        }}
        className="fouza-hub-tap relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-secondary"
      >
        <Bell className="size-4" aria-hidden />
        {feed.unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {feed.unread > 9 ? "9+" : feed.unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-border bg-card p-3 text-foreground shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Notifications</p>
            {feed.unread > 0 ? (
              <button
                type="button"
                onClick={() => void markAll()}
                className="text-xs font-medium text-primary hover:underline"
              >
                Mark all read
              </button>
            ) : null}
          </div>
          {!feed.items.length ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
              {feed.ready
                ? "No notifications yet."
                : "Notifications are unavailable right now."}
            </p>
          ) : (
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {feed.items.map((item) => {
                const href =
                  item.href && item.href.startsWith("/admin") ? item.href : routes.admin.notifications;
                return (
                  <li key={item.id}>
                    <Link
                      href={href}
                      onClick={() => {
                        void openItem(item.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "block rounded-xl px-3 py-2 hover:bg-secondary",
                        item.isRead ? "opacity-80" : "bg-secondary/60",
                      )}
                    >
                      <span className="block text-sm font-medium">{item.title}</span>
                      {item.body ? (
                        <span className="mt-0.5 block text-xs text-muted-foreground">{item.body}</span>
                      ) : null}
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        {whenLabel(item.createdAt)}
                        {item.isRead ? "" : " · Unread"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href={routes.admin.notifications}
            onClick={() => setOpen(false)}
            className="mt-2 block text-center text-xs font-medium text-primary hover:underline"
          >
            Open notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}
