import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

const roleBadgeMap: Record<string, "default" | "warning" | "editor" | "success"> = {
  USER: "default",
  EDITOR: "warning",
  ADMIN: "editor",
  SUPER_ADMIN: "editor",
};

export default async function AdminUsersPage() {
  const [users, subscribers] = await Promise.all([
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true, name: true, email: true, role: true, createdAt: true, emailVerified: true,
        _count: { select: { reviews: true } },
      },
    }),
    db.newsletterSubscriber.count({ where: { confirmed: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Users</h2>
          <p className="text-sm text-muted-foreground">
            {formatNumber(users.length)} registered users · {formatNumber(subscribers)} newsletter subscribers
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">User</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Role</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Reviews</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Verified</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border hover:bg-muted/30 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold">
                          {u.name?.[0]?.toUpperCase() || u.email?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{u.name || "—"}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={roleBadgeMap[u.role] || "default"} className="text-xs">{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm">{u._count.reviews}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.emailVerified ? "success" : "warning"} className="text-xs">
                        {u.emailVerified ? "Verified" : "Pending"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
