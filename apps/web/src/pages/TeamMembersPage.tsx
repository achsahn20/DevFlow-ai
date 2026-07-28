import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getWorkspaceMembers, inviteWorkspaceMember } from "../services/workspace.api";

export function TeamMembersPage() {
  const { workspaceId = "" } = useParams();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ email: "", role: "DEVELOPER" });

  const membersQuery = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => getWorkspaceMembers(workspaceId),
    enabled: Boolean(workspaceId)
  });

  const inviteMutation = useMutation({
    mutationFn: () => inviteWorkspaceMember(workspaceId, form),
    onSuccess: () => {
      setForm({ email: "", role: "DEVELOPER" });
      void queryClient.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
    }
  });

  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="glass-panel p-6">
        <h1 className="text-3xl font-semibold text-white">Team members</h1>
        <div className="mt-5 space-y-3">
          {(membersQuery.data ?? []).map((member: any) => (
            <div key={member.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
              <div>
                <p className="font-medium text-white">{member.user.fullName}</p>
                <p className="text-sm text-slate-400">{member.user.email}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-cyan-300">{member.role}</p>
                <p className="text-xs text-slate-500">{member.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel space-y-4 p-6">
        <h2 className="section-title">Invite a teammate</h2>
        <input className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" placeholder="Email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        <select className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
          <option>ADMIN</option>
          <option>DEVELOPER</option>
          <option>VIEWER_CLIENT</option>
        </select>
        <button onClick={() => inviteMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
          Send invite
        </button>
      </div>
    </div>
  );
}
