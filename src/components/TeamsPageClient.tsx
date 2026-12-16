"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DanceTeam } from "@/lib/types";

export default function TeamsPage() {
  const [teams, setTeams] = useState<DanceTeam[]>([]);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.from("dance_teams").select("*").order("created_at");
    setTeams((data ?? []) as DanceTeam[]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
  }, [load]);

  async function addTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    const supabase = createClient();

    let team_photo: string | null = null;
    if (file) {
      const path = `${crypto.randomUUID()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("team-photos").upload(path, file);
      if (uploadError) {
        setError(uploadError.message);
        setBusy(false);
        return;
      }
      team_photo = supabase.storage.from("team-photos").getPublicUrl(path).data.publicUrl;
    }

    const { error: insertError } = await supabase.from("dance_teams").insert({
      team_name: name.trim(),
      team_photo,
    });

    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setName("");
    setFile(null);
    load();
  }

  async function toggleActive(team: DanceTeam) {
    const supabase = createClient();
    await supabase.from("dance_teams").update({ is_active: !team.is_active }).eq("id", team.id);
    load();
  }

  async function deleteTeam(team: DanceTeam) {
    if (!confirm(`Delete "${team.team_name}"? This cannot be undone.`)) return;
    const supabase = createClient();
    setError(null);
    const { error: deleteError } = await supabase.from("dance_teams").delete().eq("id", team.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    if (team.team_photo) {
      const oldPath = getTeamPhotoPath(team.team_photo);
      if (oldPath) {
        await supabase.storage.from("team-photos").remove([oldPath]);
      }
    }
    load();
  }

  function getTeamPhotoPath(publicUrl: string) {
    const marker = "/team-photos/";
    const markerIndex = publicUrl.indexOf(marker);
    if (markerIndex === -1) return null;
    try {
      return decodeURIComponent(publicUrl.slice(markerIndex + marker.length));
    } catch {
      return publicUrl.slice(markerIndex + marker.length);
    }
  }

  async function saveTeam(team: DanceTeam) {
    if (!editName.trim()) return;

    const supabase = createClient();
    setSavingId(team.id);
    setError(null);

    let teamPhoto = team.team_photo;
    let uploadedPath: string | null = null;

    if (editFile) {
      uploadedPath = `${crypto.randomUUID()}-${editFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("team-photos")
        .upload(uploadedPath, editFile);
      if (uploadError) {
        setError(uploadError.message);
        setSavingId(null);
        return;
      }
      teamPhoto = supabase.storage.from("team-photos").getPublicUrl(uploadedPath).data.publicUrl;
    } else if (removePhoto) {
      teamPhoto = null;
    }

    const { error: updateError } = await supabase
      .from("dance_teams")
      .update({
        team_name: editName.trim(),
        team_photo: teamPhoto,
      })
      .eq("id", team.id);

    if (updateError) {
      if (uploadedPath) {
        await supabase.storage.from("team-photos").remove([uploadedPath]);
      }
      setError(updateError.message);
      setSavingId(null);
      return;
    }

    if (team.team_photo && (editFile || removePhoto)) {
      const oldPath = getTeamPhotoPath(team.team_photo);
      if (oldPath) {
        await supabase.storage.from("team-photos").remove([oldPath]);
      }
    }

    setSavingId(null);
    setEditingId(null);
    setEditFile(null);
    setRemovePhoto(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dance Team Management</h1>
        <p className="text-sm text-slate-400">Add teams, upload photos, and control who&apos;s open for voting.</p>
      </div>

      <form onSubmit={addTeam} className="flex flex-wrap items-end gap-3 rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
        <div>
          <label className="mb-1 block text-xs text-slate-400">Team Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            placeholder="e.g. Shadow Steppers"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Photo (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-sm text-slate-300"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500 disabled:opacity-50"
        >
          {busy ? "Adding..." : "Add Team"}
        </button>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <div key={team.id} className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
            {team.team_photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={team.team_photo}
                alt={team.team_name}
                className="mb-3 h-36 w-full rounded-lg object-cover"
              />
            ) : (
              <div className="mb-3 flex h-36 w-full items-center justify-center rounded-lg bg-slate-800 text-slate-600">
                No Photo
              </div>
            )}

            {editingId === team.id ? (
              <div className="mb-3 space-y-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Team Name</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Replace Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setEditFile(e.target.files?.[0] ?? null);
                      if (e.target.files?.[0]) setRemovePhoto(false);
                    }}
                    className="w-full text-xs text-slate-300"
                  />
                </div>
                {team.team_photo && (
                  <label className="flex items-center gap-2 text-xs text-slate-400">
                    <input
                      type="checkbox"
                      checked={removePhoto}
                      onChange={(e) => {
                        setRemovePhoto(e.target.checked);
                        if (e.target.checked) setEditFile(null);
                      }}
                    />
                    Remove current photo
                  </label>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => saveTeam(team)}
                    disabled={savingId === team.id || !editName.trim()}
                    className="text-sm text-emerald-400 hover:underline disabled:opacity-50"
                  >
                    {savingId === team.id ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setEditFile(null);
                      setRemovePhoto(false);
                    }}
                    className="text-sm text-slate-400 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="mb-2 font-semibold text-white">{team.team_name}</p>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className={team.is_active ? "text-emerald-400" : "text-slate-500"}>
                {team.is_active ? "Active for voting" : "Inactive"}
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setEditingId(team.id);
                    setEditName(team.team_name);
                    setEditFile(null);
                    setRemovePhoto(false);
                  }}
                  className="text-fuchsia-400 hover:underline"
                >
                  Edit
                </button>
                <button onClick={() => toggleActive(team)} className="text-amber-400 hover:underline">
                  {team.is_active ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => deleteTeam(team)} className="text-red-400 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {teams.length === 0 && <p className="text-slate-500">No dance teams added yet.</p>}
      </div>
    </div>
  );
}
