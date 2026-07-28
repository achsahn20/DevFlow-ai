import type { PropsWithChildren } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Bot, ChartColumnBig, FolderKanban, LayoutDashboard, Settings, Users } from "lucide-react";
import { useAuthStore } from "../../store/auth.store";
import { cn } from "../../utils/cn";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "" },
  { label: "Projects", icon: FolderKanban, to: "projects" },
  { label: "AI Reviews", icon: Bot, to: "ai/code-review" },
  { label: "Reports", icon: ChartColumnBig, to: "reports" },
  { label: "Team", icon: Users, to: "team" },
  { label: "Settings", icon: Settings, to: "settings" }
];

export function AppShell({ children }: PropsWithChildren) {
  const location = useLocation();
  const { workspaceId } = useParams();
  const user = useAuthStore((state) => state.user);
  const workspaces = useAuthStore((state) => state.workspaces);

  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-6 px-4 py-5 lg:grid-cols-[260px_1fr] lg:px-6">
        <aside className="glass-panel flex flex-col gap-6 p-5">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-cyan-300">DevFlow AI</div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Engineering OS</h1>
            <p className="mt-2 text-sm text-slate-300">AI-assisted project delivery for modern software teams.</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
            <p className="text-sm text-slate-400">Signed in as</p>
            <p className="mt-1 font-medium text-white">{user?.fullName ?? "Guest"}</p>
            <p className="text-sm text-slate-400">{user?.email ?? ""}</p>
          </div>

          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.25em] text-slate-500">Workspaces</p>
            <div className="space-y-2">
              {workspaces.map((workspace) => (
                <Link
                  key={workspace.id}
                  to={`/app/${workspace.id}`}
                  className={cn(
                    "block rounded-2xl border px-4 py-3 text-sm transition",
                    workspace.id === workspaceId
                      ? "border-cyan-400/40 bg-cyan-400/10 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white"
                  )}
                >
                  <div className="font-medium">{workspace.name}</div>
                  <div className="text-xs text-slate-400">{workspace.role}</div>
                </Link>
              ))}
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const href = workspaceId ? `/app/${workspaceId}/${item.to}`.replace(/\/$/, "") : "/";
              const active = location.pathname === href || location.pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={item.label}
                  to={href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                    active
                      ? "bg-white text-slate-950"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main>{children}</main>
      </div>
    </div>
  );
}
