import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type AuditLogEntry = {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
  actor_name: string | null;
};

function formatSast(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-ZA", {
    timeZone: "Africa/Johannesburg",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function AuditLogCard({ entries }: { entries: AuditLogEntry[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h5">POPIA Audit Log (Admin only)</CardTitle>
        <CardDescription>
          Latest 50 recorded staff actions (SAST). Read-only accountability trail — excludes raw
          clinical payloads.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!entries.length ? (
          <p className="text-sm text-muted-foreground">No audit log events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b bg-secondary/40">
                <tr>
                  <th className="px-3 py-2.5 font-medium">When (SAST)</th>
                  <th className="px-3 py-2.5 font-medium">Staff member</th>
                  <th className="px-3 py-2.5 font-medium">Action</th>
                  <th className="px-3 py-2.5 font-medium">Entity</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="border-b last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-muted-foreground">
                      {formatSast(entry.created_at)}
                    </td>
                    <td className="px-3 py-2">{entry.actor_name || "System"}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{entry.action}</td>
                    <td className="px-3 py-2 text-muted-foreground">{entry.entity_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
