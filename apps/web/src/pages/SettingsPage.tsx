import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { updateWorkspaceSettings } from "../services/workspace.api";

export function SettingsPage() {
  const { workspaceId = "" } = useParams();
  const [allowViewerComments, setAllowViewerComments] = useState(true);
  const [brandingName, setBrandingName] = useState("DevFlow AI");

  const settingsMutation = useMutation({
    mutationFn: () =>
      updateWorkspaceSettings(workspaceId, {
        allowViewerComments,
        branding: { displayName: brandingName }
      })
  });

  return (
    <div className="page-shell">
      <div className="glass-panel max-w-3xl space-y-5 p-6">
        <h1 className="text-3xl font-semibold text-white">Workspace settings</h1>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Display name</span>
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" value={brandingName} onChange={(event) => setBrandingName(event.target.value)} />
        </label>
        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">
          <input type="checkbox" checked={allowViewerComments} onChange={(event) => setAllowViewerComments(event.target.checked)} />
          Allow viewer/client comments on tasks
        </label>
        <button onClick={() => settingsMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
          Save settings
        </button>
      </div>
    </div>
  );
}
