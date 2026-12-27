import { Eye, EyeOff } from "lucide-react";

import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { requireStaff } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { setReviewVisibility, syncGoogleReviewsAction } from "@/features/reviews";

async function syncAction() {
  "use server";
  await syncGoogleReviewsAction();
}

async function toggleVisibilityAction(formData: FormData) {
  "use server";
  const id = formData.get("id")?.toString();
  const nextVisible = formData.get("nextVisible") === "true";
  if (!id) return;
  await setReviewVisibility(id, nextVisible);
}

export default async function ReviewsAdminPage() {
  await requireStaff();
  const supabase = await createClient();
  const { data: reviews } = await supabase
    .from("google_reviews")
    .select("*")
    .order("synced_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">Reviews</h1>
          <p className="text-sm text-muted-foreground">Google Reviews cache and visibility.</p>
        </div>
        <form action={syncAction}>
          <Button type="submit">Sync Google Reviews</Button>
        </form>
      </div>
      {!reviews?.length ? (
        <EmptyState
          title="No reviews synced"
          description="Click Sync to load official Google Business reviews. Optional: set GOOGLE_PLACES_API_KEY to refresh Places Details (top 5)."
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {r.author_name} · {r.rating}/5 ·{" "}
                  <span className={r.is_visible ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}>
                    {r.is_visible ? "Visible" : "Hidden"}
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
              </div>
              <form action={toggleVisibilityAction}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="nextVisible" value={r.is_visible ? "false" : "true"} />
                <Button type="submit" variant="outline" size="sm">
                  {r.is_visible ? (
                    <>
                      <EyeOff className="mr-1.5 size-3.5" aria-hidden />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="mr-1.5 size-3.5" aria-hidden />
                      Show
                    </>
                  )}
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
